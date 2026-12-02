import fs from 'fs';
import path from 'path';
import { APPIUM_CONFIG } from '../config/appium.config';
import { FullExecutionReport, HistoricalBuildRecord } from '../config/types';

function escapeHtml(str: unknown): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function baseStyles(): string {
  return `
    :root { --bg:#06182B; --panel:#0F243D; --card:#132C4A; --text:#F1F5F9; --muted:#94A3B8; --emerald:#10B981; --red:#EF4444; --amber:#F59E0B; --blue:#38BDF8; --border:#1E3A5F; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; background:var(--bg); color:var(--text); line-height:1.5; }
    a { color:var(--blue); text-decoration:none; }
    a:hover { text-decoration:underline; }
    .container { max-width:1360px; margin:0 auto; padding:24px; }
    .nav { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; padding:16px 24px; background:var(--panel); border-bottom:1px solid var(--border); position:sticky; top:0; z-index:20; }
    .nav-links { display:flex; gap:12px; flex-wrap:wrap; }
    .nav-pill { padding:8px 14px; border-radius:8px; background:var(--card); border:1px solid var(--border); color:var(--text); font-weight:600; font-size:13px; }
    .nav-pill.active { background:var(--emerald); color:#052E16; border-color:var(--emerald); }
    .grid { display:grid; gap:16px; grid-template-columns:repeat(auto-fit,minmax(190px,1fr)); margin:20px 0; }
    .card { background:var(--panel); border:1px solid var(--border); border-radius:12px; padding:16px; }
    .kpi-label { font-size:12px; color:var(--muted); text-transform:uppercase; letter-spacing:0.06em; }
    .kpi-val { font-size:28px; font-weight:800; margin-top:6px; }
    .badge { display:inline-block; padding:3px 9px; border-radius:999px; font-size:11px; font-weight:700; }
    .badge-pass { background:#064E3B; color:#6EE7B7; }
    .badge-fail { background:#7F1D1D; color:#FCA5A5; }
    .badge-skip { background:#78350F; color:#FCD34D; }
    table { width:100%; border-collapse:collapse; background:var(--panel); border-radius:10px; overflow:hidden; font-size:13px; }
    th, td { padding:10px 12px; text-align:left; border-bottom:1px solid var(--border); vertical-align:top; }
    th { background:#0A1E36; color:#CBD5E1; font-size:12px; text-transform:uppercase; }
    tr:hover td { background:#112945; }
    .toolbar { display:flex; gap:10px; flex-wrap:wrap; margin:16px 0; }
    input, select { background:var(--panel); color:var(--text); border:1px solid var(--border); border-radius:8px; padding:8px 12px; font-size:13px; }
    .bar-bg { height:10px; background:#0A1E36; border-radius:99px; overflow:hidden; min-width:110px; }
    .bar-fill { height:100%; background:var(--emerald); }
    .shot-grid { display:grid; gap:16px; grid-template-columns:repeat(auto-fill,minmax(260px,1fr)); }
    .shot-card img { width:100%; border-radius:8px; border:1px solid var(--border); background:#000; }
    pre { background:#050F1C; padding:10px; border-radius:8px; overflow-x:auto; font-size:11.5px; color:#FCA5A5; }
  `;
}

function buildNavbar(active: 'execution' | 'dashboard' | 'trends'): string {
  return `
    <div class="nav">
      <div><strong>OrphaAI Android E2E QA Portal</strong> <span style="color:#94A3B8;font-size:12px;">Appium UiAutomator2</span></div>
      <div class="nav-links">
        <a class="nav-pill ${active === 'execution' ? 'active' : ''}" href="execution-report.html">Execution Report</a>
        <a class="nav-pill ${active === 'dashboard' ? 'active' : ''}" href="dashboard.html">Executive Dashboard</a>
        <a class="nav-pill ${active === 'trends' ? 'active' : ''}" href="trends.html">Historical Trends</a>
        <a class="nav-pill" href="summary.md">Markdown Summary</a>
      </div>
    </div>
  `;
}

function buildTrendSvg(history: HistoricalBuildRecord[]): string {
  if (history.length === 0) {
    return '<p style="color:#94A3B8;">No historical builds recorded yet.</p>';
  }
  const width = 920;
  const height = 220;
  const padX = 48;
  const padY = 24;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;
  const points = history.slice(-15);
  const coords = points.map((pt, i) => {
    const x = points.length === 1 ? padX + plotW / 2 : padX + (i / (points.length - 1)) * plotW;
    const y = padY + plotH - (Math.max(0, Math.min(100, pt.passPercentage)) / 100) * plotH;
    return { x, y, pt };
  });
  const polyline = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');

  return `
    <svg viewBox="0 0 ${width} ${height}" style="width:100%;max-width:960px;height:auto;background:#081B31;border-radius:10px;border:1px solid #1E3A5F;">
      <line x1="${padX}" y1="${padY}" x2="${width - padX}" y2="${padY}" stroke="#1E3A5F" stroke-dasharray="4" />
      <line x1="${padX}" y1="${padY + plotH * 0.05}" x2="${width - padX}" y2="${padY + plotH * 0.05}" stroke="#10B981" stroke-dasharray="3" opacity="0.55" />
      <line x1="${padX}" y1="${padY + plotH}" x2="${width - padX}" y2="${padY + plotH}" stroke="#334155" />
      <text x="8" y="${padY + 5}" fill="#94A3B8" font-size="11">100%</text>
      <text x="8" y="${padY + plotH * 0.05 + 4}" fill="#10B981" font-size="10">95% SLA</text>
      <text x="12" y="${padY + plotH}" fill="#94A3B8" font-size="11">0%</text>
      ${points.length > 1 ? `<polyline fill="none" stroke="#38BDF8" stroke-width="3" points="${polyline}" />` : ''}
      ${coords
        .map(
          (c) => `
          <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="5" fill="${
            c.pt.passPercentage >= 95 ? '#10B981' : '#EF4444'
          }" />
          <text x="${c.x.toFixed(1)}" y="${(c.y - 10).toFixed(1)}" text-anchor="middle" fill="#F1F5F9" font-size="10">#${escapeHtml(
            c.pt.buildNumber
          )} (${c.pt.passPercentage}%)</text>
        `
        )
        .join('')}
    </svg>
  `;
}

function relativeAssetHref(absOrRelPath: string | undefined, folderName: 'screenshots' | 'logs'): string {
  if (!absOrRelPath) return '';
  return `${folderName}/${encodeURIComponent(path.basename(absOrRelPath))}`;
}

export function generateHtmlReports(
  report: FullExecutionReport,
  history: HistoricalBuildRecord[],
  htmlDir = APPIUM_CONFIG.paths.htmlDir
): { executionReportPath: string; dashboardPath: string; trendsPath: string } {
  fs.mkdirSync(htmlDir, { recursive: true });

  const { environment: env, metrics: m } = report;
  const durationSec = (m.totalDurationMs / 1000).toFixed(2);
  const failedItems = report.results.filter((r) => r.status === 'FAILED' || r.status === 'BLOCKED');

  const screenshotFiles = Array.from(
    new Set(
      report.results
        .flatMap((r) => [r.screenshotPath, r.deviceScreenshotPath])
        .filter((p): p is string => Boolean(p && fs.existsSync(p)))
    )
  );

  // 1. execution-report.html
  const execHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>OrphaAI Android E2E Execution Report — Build #${escapeHtml(env.buildNumber)}</title>
<style>${baseStyles()}</style>
</head>
<body>
${buildNavbar('execution')}
<div class="container">
  <h1 style="margin:0 0 6px;">Android Appium E2E Execution Report</h1>
  <p style="color:#94A3B8;margin:0 0 18px;">
    Build <strong>#${escapeHtml(env.buildNumber)}</strong> • Date: ${escapeHtml(env.executionDate)} • Branch: <code>${escapeHtml(env.gitBranch)}</code> (${escapeHtml(env.gitCommit)}) •
    Gate: <span class="badge ${m.qualityGatePassed ? 'badge-pass' : 'badge-fail'}">${m.qualityGatePassed ? 'PASSED' : 'FAILED'}</span>
  </p>

  <div class="grid">
    <div class="card"><div class="kpi-label">Total Tests</div><div class="kpi-val">${m.totalTests}</div></div>
    <div class="card"><div class="kpi-label">Executed</div><div class="kpi-val">${m.executed}</div></div>
    <div class="card"><div class="kpi-label">Passed</div><div class="kpi-val" style="color:var(--emerald);">${m.passed}</div></div>
    <div class="card"><div class="kpi-label">Failed / Blocked</div><div class="kpi-val" style="color:${m.failed + m.blocked > 0 ? 'var(--red)' : 'var(--emerald)'};">${m.failed + m.blocked}</div></div>
    <div class="card"><div class="kpi-label">Skipped</div><div class="kpi-val" style="color:var(--amber);">${m.skipped}</div></div>
    <div class="card"><div class="kpi-label">Pass Percentage</div><div class="kpi-val" style="color:${m.passPercentage >= 95 ? 'var(--emerald)' : 'var(--red)'};">${m.passPercentage}%</div></div>
    <div class="card"><div class="kpi-label">Execution Duration</div><div class="kpi-val">${durationSec}s</div></div>
  </div>

  <div class="card" style="margin-bottom:20px;">
    <h3 style="margin-top:0;">Device &amp; Build Information</h3>
    <div class="grid" style="margin:0;">
      <div><strong>Device:</strong> ${escapeHtml(env.deviceName)} (${escapeHtml(env.udid)})</div>
      <div><strong>Android Version:</strong> Android ${escapeHtml(env.androidVersion)} (API ${escapeHtml(env.apiLevel)})</div>
      <div><strong>App Version:</strong> v${escapeHtml(env.apkVersion)} (code ${escapeHtml(env.apkVersionCode)})</div>
      <div><strong>Package:</strong> <code>${escapeHtml(env.appPackage)}</code></div>
      <div><strong>Appium Server:</strong> <code>${escapeHtml(env.appiumUrl)}</code></div>
      <div><strong>API Base URL:</strong> <code>${escapeHtml(env.apiBaseUrl)}</code></div>
    </div>
  </div>

  <div class="card" style="margin-bottom:20px;">
    <h3 style="margin-top:0;">Historical Pass Rate Trend</h3>
    ${buildTrendSvg(history)}
  </div>

  ${
    failedItems.length > 0
      ? `<div class="card" style="margin-bottom:20px;border-color:#7F1D1D;">
          <h3 style="margin-top:0;color:#FCA5A5;">Failure Details (${failedItems.length})</h3>
          ${failedItems
            .map(
              (f) => `<div style="margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid #1E3A5F;">
                <strong>${escapeHtml(f.testCaseId)} — ${escapeHtml(f.testName)}</strong> (${escapeHtml(f.module)})<br/>
                <span style="color:#FCA5A5;">Reason: ${escapeHtml(f.failureReason || f.actualResult)}</span>
                ${f.screenshotPath ? ` • <a href="${relativeAssetHref(f.screenshotPath, 'screenshots')}">Failure Screenshot</a>` : ''}
                ${f.deviceLogPath ? ` • <a href="${relativeAssetHref(f.deviceLogPath, 'logs')}">Logcat</a>` : ''}
                ${f.stackTrace ? `<pre>${escapeHtml(f.stackTrace)}</pre>` : ''}
              </div>`
            )
            .join('')}
        </div>`
      : ''
  }

  ${
    screenshotFiles.length > 0
      ? `<div class="card" style="margin-bottom:20px;">
          <h3 style="margin-top:0;">Captured Device &amp; Failure Screenshots (${screenshotFiles.length})</h3>
          <div class="shot-grid">
            ${screenshotFiles
              .slice(0, 24)
              .map(
                (p) => `<div class="shot-card">
                  <div style="font-size:12px;color:#94A3B8;margin-bottom:6px;">${escapeHtml(path.basename(p))}</div>
                  <img src="${relativeAssetHref(p, 'screenshots')}" alt="${escapeHtml(path.basename(p))}" loading="lazy" />
                </div>`
              )
              .join('')}
          </div>
        </div>`
      : ''
  }

  <div class="card">
    <h3 style="margin-top:0;">All Executed Test Cases (${report.results.length})</h3>
    <div class="toolbar">
      <input id="searchBox" type="text" placeholder="Filter by ID, module, test name..." oninput="filterRows()" style="min-width:260px;" />
      <select id="statusFilter" onchange="filterRows()">
        <option value="ALL">All Statuses</option>
        <option value="PASSED">PASSED</option>
        <option value="FAILED">FAILED</option>
        <option value="SKIPPED">SKIPPED</option>
        <option value="BLOCKED">BLOCKED</option>
      </select>
    </div>
    <table id="tcTable">
      <thead>
        <tr>
          <th>Test ID</th><th>Module</th><th>Test Name</th><th>Priority</th><th>Status</th><th>Time (ms)</th><th>Actual Result</th>
        </tr>
      </thead>
      <tbody>
        ${report.results
          .map(
            (r) => `<tr data-status="${r.status}">
              <td><code>${escapeHtml(r.testCaseId)}</code></td>
              <td>${escapeHtml(r.module)}</td>
              <td>${escapeHtml(r.testName)}</td>
              <td>${escapeHtml(r.priority)}</td>
              <td><span class="badge ${r.status === 'PASSED' ? 'badge-pass' : r.status === 'SKIPPED' ? 'badge-skip' : 'badge-fail'}">${r.status}</span></td>
              <td>${r.executionTimeMs}</td>
              <td>${escapeHtml(r.actualResult)}</td>
            </tr>`
          )
          .join('')}
      </tbody>
    </table>
  </div>
</div>
<script>
function filterRows(){
  var q = document.getElementById('searchBox').value.toLowerCase();
  var st = document.getElementById('statusFilter').value;
  var rows = document.querySelectorAll('#tcTable tbody tr');
  rows.forEach(function(tr){
    var txt = tr.textContent.toLowerCase();
    var rowStatus = tr.getAttribute('data-status');
    var show = (!q || txt.indexOf(q) !== -1) && (st === 'ALL' || rowStatus === st);
    tr.style.display = show ? '' : 'none';
  });
}
</script>
</body>
</html>`;

  // 2. dashboard.html
  const dashHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>OrphaAI Mobile QA Executive Dashboard</title>
<style>${baseStyles()}</style>
</head>
<body>
${buildNavbar('dashboard')}
<div class="container">
  <h1>Executive Quality Dashboard — Build #${escapeHtml(env.buildNumber)}</h1>
  <div class="grid">
    <div class="card"><div class="kpi-label">Pass Rate</div><div class="kpi-val" style="color:var(--emerald);">${m.passPercentage}%</div></div>
    <div class="card"><div class="kpi-label">Critical Failure Rate</div><div class="kpi-val" style="color:${m.criticalFailed > 0 ? 'var(--red)' : 'var(--emerald)'};">${m.criticalFailureRatePct}%</div></div>
    <div class="card"><div class="kpi-label">Avg Case Latency</div><div class="kpi-val">${m.avgDurationMs} ms</div></div>
    <div class="card"><div class="kpi-label">Total Suite Time</div><div class="kpi-val">${durationSec}s</div></div>
  </div>
  <div class="card">
    <h3 style="margin-top:0;">Module Breakdown (20 Test Domains)</h3>
    <table>
      <thead><tr><th>Module</th><th>Total</th><th>Executed</th><th>Passed</th><th>Failed</th><th>Skipped</th><th>Pass Rate</th><th>Visual</th></tr></thead>
      <tbody>
        ${report.moduleBreakdown
          .map(
            (mod) => `<tr>
              <td><strong>${escapeHtml(mod.module)}</strong></td>
              <td>${mod.total}</td>
              <td>${mod.executed}</td>
              <td style="color:#6EE7B7;">${mod.passed}</td>
              <td style="color:${mod.failed > 0 ? '#FCA5A5' : '#94A3B8'};">${mod.failed}</td>
              <td>${mod.skipped}</td>
              <td>${mod.passRatePct}%</td>
              <td><div class="bar-bg"><div class="bar-fill" style="width:${mod.passRatePct}%;background:${mod.passRatePct >= 95 ? '#10B981' : '#EF4444'};"></div></div></td>
            </tr>`
          )
          .join('')}
      </tbody>
    </table>
  </div>
</div>
</body>
</html>`;

  // 3. trends.html
  const trendsHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>OrphaAI Android Historical Trends</title>
<style>${baseStyles()}</style>
</head>
<body>
${buildNavbar('trends')}
<div class="container">
  <h1>Historical Build Execution Trends</h1>
  <div class="card" style="margin-bottom:20px;">
    <h3 style="margin-top:0;">Pass Rate Over Recent CI Builds</h3>
    ${buildTrendSvg(history)}
  </div>
  <div class="card">
    <h3 style="margin-top:0;">Archived Build History (${history.length} Builds)</h3>
    <table>
      <thead><tr><th>Build #</th><th>Date (UTC)</th><th>Commit</th><th>Branch</th><th>APK</th><th>Device</th><th>Executed</th><th>Passed</th><th>Failed</th><th>Pass %</th><th>Duration</th><th>Report</th></tr></thead>
      <tbody>
        ${[...history]
          .reverse()
          .map(
            (h) => `<tr>
              <td><strong>#${escapeHtml(h.buildNumber)}</strong></td>
              <td>${escapeHtml(h.executionDate)}</td>
              <td><code>${escapeHtml(h.gitCommit)}</code></td>
              <td>${escapeHtml(h.gitBranch)}</td>
              <td>v${escapeHtml(h.apkVersion)}</td>
              <td>${escapeHtml(h.deviceName)} (Android ${escapeHtml(h.androidVersion)})</td>
              <td>${h.executed}/${h.totalTests}</td>
              <td style="color:#6EE7B7;">${h.passed}</td>
              <td style="color:${h.failed > 0 ? '#FCA5A5' : '#94A3B8'};">${h.failed}</td>
              <td><span class="badge ${h.passPercentage >= 95 ? 'badge-pass' : 'badge-fail'}">${h.passPercentage}%</span></td>
              <td>${(h.totalDurationMs / 1000).toFixed(2)}s</td>
              <td><a href="${escapeHtml(h.reportRelativeUrl)}">Open Build Report</a></td>
            </tr>`
          )
          .join('')}
      </tbody>
    </table>
  </div>
</div>
</body>
</html>`;

  const executionReportPath = path.join(htmlDir, 'execution-report.html');
  const dashboardPath = path.join(htmlDir, 'dashboard.html');
  const trendsPath = path.join(htmlDir, 'trends.html');

  fs.writeFileSync(executionReportPath, execHtml, 'utf8');
  fs.writeFileSync(dashboardPath, dashHtml, 'utf8');
  fs.writeFileSync(trendsPath, trendsHtml, 'utf8');

  return { executionReportPath, dashboardPath, trendsPath };
}
