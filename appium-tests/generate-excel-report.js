/**
 * ============================================================================
 * ORPHAAI ANDROID MOBILE - NODE.JS EXCEL E2E ANALYSIS REPORT GENERATOR
 * File: appium-tests/generate-excel-report.js
 * Builds a formatted multi-sheet Excel analysis workbook directly from
 * live Appium UiAutomator2 execution results (reports/latest-results.json).
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const REPORTS_DIR = path.resolve(__dirname, 'reports');
const DEFAULT_JSON_PATH = path.join(REPORTS_DIR, 'latest-results.json');
const DEFAULT_XLSX_PATH = path.join(REPORTS_DIR, 'Appium_Android_E2E_Test_Report.xlsx');

function styleHeaderRow(row, fillArgb = 'FF06182B') {
  row.height = 24;
  row.eachCell((cell) => {
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillArgb } };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    };
  });
}

function applyThinBorders(cell) {
  cell.border = {
    top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  };
}

async function generateExcelReport(runSummary, outputPath = DEFAULT_XLSX_PATH) {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  const results = Array.isArray(runSummary?.results) ? runSummary.results : [];
  const total = results.length;
  const passed = results.filter((r) => r.status === 'PASSED').length;
  const failed = results.filter((r) => r.status === 'FAILED').length;
  const skipped = results.filter((r) => r.status === 'SKIPPED').length;
  const passRate = total > 0 ? Number(((passed / total) * 100).toFixed(2)) : 0;

  const durations = results.map((r) => Number(r.durationMs || 0));
  const totalDurationMs = runSummary?.totalDurationMs || durations.reduce((a, b) => a + b, 0);
  const avgDurationMs = total > 0 ? Math.round(durations.reduce((a, b) => a + b, 0) / total) : 0;
  const minDurationMs = durations.length > 0 ? Math.min(...durations) : 0;
  const maxDurationMs = durations.length > 0 ? Math.max(...durations) : 0;

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'OrphaAI Appium Android Runner';
  workbook.created = new Date();

  // Sheet 1: Executive Summary
  const wsSummary = workbook.addWorksheet('Executive Summary');
  wsSummary.views = [{ showGridLines: true }];
  wsSummary.mergeCells('A1:F1');
  const title = wsSummary.getCell('A1');
  title.value = 'OrphaAI Android Mobile App — Appium End-to-End Analysis Report';
  title.font = { name: 'Calibri', size: 16, bold: true, color: { argb: 'FF06182B' } };
  wsSummary.getRow(1).height = 30;

  wsSummary.mergeCells('A2:F2');
  const sub = wsSummary.getCell('A2');
  sub.value = `Executed: ${runSummary?.executedAt || new Date().toISOString()} | Package: ${runSummary?.appPackage || 'com.orphaai.app'} | Device: ${runSummary?.deviceName || 'Android Device'}`;
  sub.font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FF64748B' } };

  const kpiHeader = wsSummary.getRow(4);
  kpiHeader.values = ['Metric', 'Value', 'Benchmark / Notes'];
  styleHeaderRow(kpiHeader, 'FF0F6E56');

  const kpiRows = [
    ['Total Executed Test Cases', total, 'Appium UiAutomator2 assertions'],
    ['Passed', passed, 'Verified native React Native Android views'],
    ['Failed', failed, failed === 0 ? 'Zero failures detected' : 'Inspect Android E2E Results sheet'],
    ['Skipped', skipped, 'Tests skipped cleanly'],
    ['Pass Rate (%)', `${passRate}%`, 'Target >= 95%'],
    ['Total Suite Duration', `${(totalDurationMs / 1000).toFixed(2)} s`, `${totalDurationMs} ms`],
    ['Average Test Duration', `${avgDurationMs} ms`, 'Per-case mobile interaction latency'],
    ['Fastest Test (Min)', `${minDurationMs} ms`, 'Minimum observed step time'],
    ['Slowest Test (Max)', `${maxDurationMs} ms`, 'Maximum observed step time'],
  ];

  kpiRows.forEach((vals, idx) => {
    const r = wsSummary.getRow(5 + idx);
    r.values = vals;
    r.height = 20;
    r.eachCell((cell, col) => {
      applyThinBorders(cell);
      cell.font = {
        name: 'Calibri',
        size: 10.5,
        bold: col <= 2,
        color: { argb: col === 2 && vals[0] === 'Failed' && failed > 0 ? 'FFB91C1C' : 'FF0F172A' },
      };
      cell.alignment = { vertical: 'middle', horizontal: col === 2 ? 'center' : 'left' };
      if (idx % 2 === 1) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
      }
    });
  });

  const catStartRow = 16;
  wsSummary.mergeCells(`A${catStartRow - 1}:F${catStartRow - 1}`);
  const catHeading = wsSummary.getCell(`A${catStartRow - 1}`);
  catHeading.value = 'Mobile Module / Category Breakdown';
  catHeading.font = { name: 'Calibri', size: 13, bold: true, color: { argb: 'FF06182B' } };

  const catHeaderRow = wsSummary.getRow(catStartRow);
  catHeaderRow.values = ['Category / Module', 'Total', 'Passed', 'Failed', 'Pass Rate', 'Avg Duration (ms)'];
  styleHeaderRow(catHeaderRow, 'FF06182B');

  const categoryMap = new Map();
  for (const r of results) {
    const key = r.category || 'General';
    if (!categoryMap.has(key)) {
      categoryMap.set(key, { total: 0, passed: 0, failed: 0, sumMs: 0 });
    }
    const entry = categoryMap.get(key);
    entry.total += 1;
    if (r.status === 'PASSED') entry.passed += 1;
    else if (r.status === 'FAILED') entry.failed += 1;
    entry.sumMs += Number(r.durationMs || 0);
  }

  let catRowIdx = catStartRow + 1;
  for (const [catName, stats] of categoryMap.entries()) {
    const rate = stats.total > 0 ? ((stats.passed / stats.total) * 100).toFixed(1) : '0.0';
    const avg = stats.total > 0 ? Math.round(stats.sumMs / stats.total) : 0;
    const r = wsSummary.getRow(catRowIdx);
    r.values = [catName, stats.total, stats.passed, stats.failed, `${rate}%`, avg];
    r.height = 20;
    r.eachCell((cell, col) => {
      applyThinBorders(cell);
      cell.font = { name: 'Calibri', size: 10.5, bold: col === 1 };
      cell.alignment = { vertical: 'middle', horizontal: col === 1 ? 'left' : 'center' };
      if (col === 3) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD1FAE5' } };
        cell.font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: 'FF065F46' } };
      } else if (col === 4 && stats.failed > 0) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } };
        cell.font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: 'FF991B1B' } };
      }
    });
    catRowIdx += 1;
  }

  wsSummary.columns = [
    { width: 34 },
    { width: 16 },
    { width: 28 },
    { width: 14 },
    { width: 14 },
    { width: 20 },
  ];

  // Sheet 2: Detailed Android E2E Test Cases
  const wsDetails = workbook.addWorksheet('Android E2E Results');
  wsDetails.views = [{ state: 'frozen', ySplit: 3, showGridLines: true }];
  wsDetails.mergeCells('A1:H1');
  wsDetails.getCell('A1').value = 'OrphaAI Android Appium UiAutomator2 Execution Matrix';
  wsDetails.getCell('A1').font = { name: 'Calibri', size: 14, bold: true, color: { argb: 'FF06182B' } };
  wsDetails.getRow(1).height = 26;

  const detHeader = wsDetails.getRow(3);
  detHeader.values = [
    '#',
    'Test ID',
    'Category / Module',
    'Test Case Name',
    'Priority',
    'Status',
    'Duration (ms)',
    'Observed Details / Error',
  ];
  styleHeaderRow(detHeader, 'FF06182B');

  results.forEach((item, idx) => {
    const r = wsDetails.getRow(4 + idx);
    r.values = [
      idx + 1,
      item.id,
      item.category,
      item.name,
      item.priority || 'P1 - High',
      item.status,
      Number(item.durationMs || 0),
      item.errorMsg || item.details || 'Verified on Android device/emulator',
    ];
    r.height = 22;
    r.eachCell((cell, col) => {
      applyThinBorders(cell);
      cell.font = { name: 'Calibri', size: 10 };
      cell.alignment = {
        vertical: 'middle',
        horizontal: col === 1 || col === 2 || col === 5 || col === 6 || col === 7 ? 'center' : 'left',
        wrapText: true,
      };
      if (col === 6) {
        if (item.status === 'PASSED') {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD1FAE5' } };
          cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF065F46' } };
        } else if (item.status === 'FAILED') {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } };
          cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF991B1B' } };
        } else {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } };
          cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF92400E' } };
        }
      } else if (idx % 2 === 1) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
      }
    });
  });

  wsDetails.columns = [
    { width: 6 },
    { width: 18 },
    { width: 26 },
    { width: 42 },
    { width: 15 },
    { width: 12 },
    { width: 15 },
    { width: 54 },
  ];

  // Sheet 3: Mobile Feature Coverage
  const wsCov = workbook.addWorksheet('Mobile Feature Coverage');
  wsCov.views = [{ showGridLines: true }];
  wsCov.mergeCells('A1:E1');
  wsCov.getCell('A1').value = 'OrphaAI Android Workflow Coverage Matrix';
  wsCov.getCell('A1').font = { name: 'Calibri', size: 14, bold: true, color: { argb: 'FF06182B' } };
  wsCov.getRow(1).height = 26;

  const covHeader = wsCov.getRow(3);
  covHeader.values = ['Mobile Area', 'Native Screens / Controls Covered', 'Executed Cases', 'Passed', 'Status'];
  styleHeaderRow(covHeader, 'FF0F6E56');

  const coverageDefs = [
    ['Home & Bottom Tab Bar', 'HomeScreen KPIs, TopHeaderBar, Android Bottom Tabs (tab-home..tab-diseases)', 'Home & Mobile Navigation'],
    ['Auth & Security (Native)', 'LoginScreen, AuthGate, Google Sign-In, AsyncStorage/SecureStore JWT, 10.0.2.2 config', 'Authentication & Security'],
    ['Repurposing Predictor', 'PredictScreen, DiseaseAutocomplete, Standard vs Repurposed, Dossier Modal, CSV Share', 'Drug Repurposing Predictor'],
    ['Tri-Partite Network', 'InteractionNetworkScreen, Svg Graph, Disease/Drug Picker Modal, Zoom, Dossier', 'Interaction Network'],
    ['Drug & Disease Libraries', 'DrugLibraryScreen, DiseaseLibraryScreen, Search/Filters, PubChem/KEGG Modals', 'Drug & Disease Libraries'],
    ['Ollama Chatbot UI', 'CapsuleBotLauncher Modal, 10.0.2.2:11434 Host Editor, Health Probe, XHR Chat', 'Ollama Chatbot UI'],
  ];

  coverageDefs.forEach(([area, scope, catKey], idx) => {
    const matching = results.filter((r) => r.category === catKey);
    const catPassed = matching.filter((r) => r.status === 'PASSED').length;
    const statusText =
      matching.length === 0 ? 'NOT RUN' : catPassed === matching.length ? 'COVERED (PASS)' : 'PARTIAL / FAIL';
    const r = wsCov.getRow(4 + idx);
    r.values = [area, scope, matching.length, catPassed, statusText];
    r.height = 24;
    r.eachCell((cell, col) => {
      applyThinBorders(cell);
      cell.font = { name: 'Calibri', size: 10, bold: col === 1 || col === 5 };
      cell.alignment = { vertical: 'middle', horizontal: col >= 3 ? 'center' : 'left', wrapText: true };
      if (col === 5 && statusText.startsWith('COVERED')) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD1FAE5' } };
        cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF065F46' } };
      }
    });
  });

  wsCov.columns = [
    { width: 28 },
    { width: 58 },
    { width: 16 },
    { width: 12 },
    { width: 18 },
  ];

  // Sheet 4: Device & Environment
  const wsEnv = workbook.addWorksheet('Device & Environment');
  wsEnv.views = [{ showGridLines: true }];
  const envHeader = wsEnv.getRow(1);
  envHeader.values = ['Property', 'Value'];
  styleHeaderRow(envHeader, 'FF06182B');

  const envRows = [
    ['Automation Engine', 'Appium UiAutomator2 (WebdriverIO)'],
    ['Appium Server URL', runSummary?.appiumUrl || 'http://127.0.0.1:4723'],
    ['Android Package', runSummary?.appPackage || 'com.orphaai.app'],
    ['Device / UDID', runSummary?.deviceName || 'auto'],
    ['Backend API URL (Emulator)', runSummary?.apiUrl || 'http://10.0.2.2:5000/api/v1'],
    ['Ollama URL (Emulator)', runSummary?.ollamaUrl || 'http://10.0.2.2:11434'],
    ['Node.js Version', runSummary?.nodeVersion || process.version],
    ['Platform Host OS', `${process.platform} (${process.arch})`],
    ['Generated At (UTC)', new Date().toISOString()],
  ];

  envRows.forEach((vals, idx) => {
    const r = wsEnv.getRow(2 + idx);
    r.values = vals;
    r.height = 20;
    r.eachCell((cell, col) => {
      applyThinBorders(cell);
      cell.font = { name: 'Calibri', size: 10, bold: col === 1 };
    });
  });
  wsEnv.columns = [{ width: 28 }, { width: 48 }];

  await workbook.xlsx.writeFile(outputPath);
  return outputPath;
}

async function runCli() {
  if (!fs.existsSync(DEFAULT_JSON_PATH)) {
    console.error(`[!] No Appium results found at ${DEFAULT_JSON_PATH}. Run "npm test" against an Android device/emulator first.`);
    process.exit(1);
  }
  const summary = JSON.parse(fs.readFileSync(DEFAULT_JSON_PATH, 'utf8'));
  const out = await generateExcelReport(summary, DEFAULT_XLSX_PATH);
  console.log(`Excel Android E2E Report generated: ${out}`);
}

if (require.main === module) {
  runCli().catch((err) => {
    console.error('[!] Failed to generate Appium Excel report:', err);
    process.exit(1);
  });
}

module.exports = { generateExcelReport, DEFAULT_JSON_PATH, DEFAULT_XLSX_PATH };
