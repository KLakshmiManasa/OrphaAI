import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { FALLBACK_API_BASE } from '../config/env';
import { getActiveApiBase } from './api';
import { getCleanDrugName, getCleanIndicationClass } from '../utils/drugFormatters';

function safeFilename(filename) {
  return String(filename || 'orphaai-report.pdf').replace(/[\\/:*?"<>|]+/g, '_');
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function exportCsvReport(diseaseName, candidates) {
  const headers = [
    'Rank',
    'Drug Name',
    'Clinical Phase',
    'Evidence Tier',
    'Disease Area',
    'Target Genes',
    'Mechanism of Action',
    'Composite Score',
  ];

  const rows = candidates.map((r, idx) => {
    const rank = r.rank || idx + 1;
    const name = (getCleanDrugName(r) || '').replace(/"/g, '""');
    const phase = String(r.clinical_phase || r.clinicalPhase || r.drug?.status || '').replace(
      /"/g,
      '""'
    );
    const tier = String(r.evidence_tier || r.evidenceLevel || '').replace(/"/g, '""');
    const area = (getCleanIndicationClass(r) || '').replace(/"/g, '""');
    const rawTargets = r.target_genes || r.targetGenes || '';
    const targets = (
      typeof rawTargets === 'string'
        ? rawTargets
        : Array.isArray(rawTargets)
        ? rawTargets.map((t) => (typeof t === 'string' ? t : t.symbol)).join(', ')
        : ''
    ).replace(/"/g, '""');
    const moa = String(
      r.mechanism_of_action || r.mechanismOfAction || r.drug?.mechanism || ''
    ).replace(/"/g, '""');
    const score =
      r.composite_score || (r.confidencePct ? (r.confidencePct / 100).toFixed(2) : '0.85');
    return [rank, `"${name}"`, `"${phase}"`, `"${tier}"`, `"${area}"`, `"${targets}"`, `"${moa}"`, score].join(
      ','
    );
  });

  const csvText = [headers.join(','), ...rows].join('\n');
  const fileName = safeFilename(
    `OrphaAI_${(diseaseName || 'results').replace(/[^A-Za-z0-9]+/g, '_')}_Data.csv`
  );

  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    return fileName;
  }

  const file = new File(Paths.cache, fileName);
  file.create({ overwrite: true });
  await file.write(csvText);

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'text/csv',
      dialogTitle: `Share ${fileName}`,
    });
  }
  return fileName;
}

function buildDossierHtml(diseaseName, candidates) {
  const soc = candidates.filter(
    (d) =>
      d &&
      (d.is_standard_of_care === true ||
        d.isStandardOfCare === true ||
        d.clinical_status === 'Approved_Standard')
  );
  const rep = candidates.filter(
    (d) =>
      d &&
      d.is_standard_of_care !== true &&
      d.isStandardOfCare !== true &&
      d.clinical_status !== 'Approved_Standard'
  );

  const renderRows = (list) =>
    list
      .map(
        (item, idx) => `
      <tr>
        <td>#${item.rank || idx + 1}</td>
        <td><strong>${escapeHtml(getCleanDrugName(item))}</strong></td>
        <td>${escapeHtml(item.clinicalPhase || item.clinical_phase || 'Investigational')}</td>
        <td>${escapeHtml(getCleanIndicationClass(item))}</td>
        <td>${escapeHtml(
          item.mechanismOfAction || item.mechanism_of_action || item.drug?.mechanism || 'N/A'
        )}</td>
      </tr>`
      )
      .join('');

  return `
  <html>
    <head>
      <style>
        body { font-family: Helvetica, Arial, sans-serif; color: #0F172A; padding: 24px; }
        h1 { color: #06182B; margin-bottom: 4px; }
        h2 { color: #0F6E56; margin-top: 24px; font-size: 16px; border-bottom: 1px solid #E2E8F0; padding-bottom: 6px; }
        .meta { color: #64748B; font-size: 12px; margin-bottom: 16px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }
        th, td { border: 1px solid #E2E8F0; padding: 8px; text-align: left; }
        th { background: #F8FAFC; color: #06182B; }
      </style>
    </head>
    <body>
      <h1>OrphaAI Drug Repurposing Dossier</h1>
      <div class="meta">Target Indication: <strong>${escapeHtml(diseaseName)}</strong> | Generated: ${escapeHtml(
    new Date().toLocaleString()
  )}</div>
      <h2>Primary Standard of Care &amp; Established Therapies (${soc.length})</h2>
      ${
        soc.length > 0
          ? `<table><tr><th>Rank</th><th>Drug</th><th>Status</th><th>Indication Class</th><th>Mechanism</th></tr>${renderRows(
              soc
            )}</table>`
          : '<p>No standard of care entries recorded.</p>'
      }
      <h2>Novel Repurposed Candidates (${rep.length})</h2>
      ${
        rep.length > 0
          ? `<table><tr><th>Rank</th><th>Drug</th><th>Phase</th><th>Original Indication</th><th>Mechanism</th></tr>${renderRows(
              rep
            )}</table>`
          : '<p>No repurposed candidates recorded.</p>'
      }
    </body>
  </html>`;
}

export async function exportPdfDossier(diseaseName, candidates) {
  const cleanName = safeFilename(
    `OrphaAI_${(diseaseName || 'Target').replace(/[^A-Za-z0-9]+/g, '_')}_Dossier.pdf`
  );
  const base = await getActiveApiBase();
  const payload = JSON.stringify({
    disease: diseaseName,
    candidates,
    predictions: candidates,
  });

  let response = null;
  try {
    response = await fetch(`${base}/export/pdf`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
    });
  } catch {
    if (base !== FALLBACK_API_BASE) {
      try {
        response = await fetch(`${FALLBACK_API_BASE}/export/pdf`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
        });
      } catch {
        response = null;
      }
    }
  }

  if (response && response.ok) {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = cleanName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      return cleanName;
    }

    const arrayBuffer = await response.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    const file = new File(Paths.cache, cleanName);
    file.create({ overwrite: true });
    await file.write(bytes);

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(file.uri, {
        mimeType: 'application/pdf',
        dialogTitle: `Share ${cleanName}`,
      });
    }
    return cleanName;
  }

  const html = buildDossierHtml(diseaseName, candidates);
  if (Platform.OS === 'web') {
    await Print.printAsync({ html });
    return cleanName;
  }
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: `Share ${cleanName}`,
    });
  }
  return cleanName;
}
