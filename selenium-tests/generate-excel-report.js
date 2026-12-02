/**
 * ============================================================================
 * ORPHAAI WEB APPLICATION - NODE.JS EXCEL E2E ANALYSIS REPORT GENERATOR
 * File: selenium-tests/generate-excel-report.js
 * Generates a formatted multi-sheet Excel analysis workbook directly from
 * live Selenium WebDriver test execution results.
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const REPORTS_DIR = path.resolve(__dirname, 'reports');
const DEFAULT_JSON_PATH = path.join(REPORTS_DIR, 'latest-results.json');
const DEFAULT_XLSX_PATH = path.join(REPORTS_DIR, 'Selenium_Web_E2E_Test_Report.xlsx');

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
  workbook.creator = 'OrphaAI Selenium Node.js Runner';
  workbook.created = new Date();

  // --------------------------------------------------------------------------
  // SHEET 1: Executive Summary & Category Analysis
  // --------------------------------------------------------------------------
  const wsSummary = workbook.addWorksheet('Executive Summary');
  wsSummary.views = [{ showGridLines: true }];

  wsSummary.mergeCells('A1:F1');
  const titleCell = wsSummary.getCell('A1');
  titleCell.value = 'OrphaAI Web Application — End-to-End Selenium Analysis Report';
  titleCell.font = { name: 'Calibri', size: 16, bold: true, color: { argb: 'FF06182B' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left' };
  wsSummary.getRow(1).height = 30;

  wsSummary.mergeCells('A2:F2');
  const subCell = wsSummary.getCell('A2');
  subCell.value = `Executed: ${runSummary?.executedAt || new Date().toISOString()} | Target: ${runSummary?.baseUrl || 'http://localhost:8081'} | Browser: ${runSummary?.browser || 'Chrome'}`;
  subCell.font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FF64748B' } };

  const kpiHeader = wsSummary.getRow(4);
  kpiHeader.values = ['Metric', 'Value', 'Benchmark / Notes'];
  styleHeaderRow(kpiHeader, 'FF0F6E56');

  const kpiRows = [
    ['Total Executed Test Cases', total, 'Complete live browser assertions'],
    ['Passed', passed, 'Assertions verified in DOM/Storage/API'],
    ['Failed', failed, failed === 0 ? 'Zero failures detected' : 'Inspect Test Results sheet'],
    ['Skipped', skipped, 'Tests skipped cleanly'],
    ['Pass Rate (%)', `${passRate}%`, 'Target >= 95%'],
    ['Total Suite Duration', `${(totalDurationMs / 1000).toFixed(2)} s`, `${totalDurationMs} ms`],
    ['Average Test Duration', `${avgDurationMs} ms`, 'Per-step execution time'],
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

  // Category Breakdown Table
  const catStartRow = 16;
  wsSummary.mergeCells(`A${catStartRow - 1}:F${catStartRow - 1}`);
  const catHeading = wsSummary.getCell(`A${catStartRow - 1}`);
  catHeading.value = 'Module / Category Breakdown';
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

  // --------------------------------------------------------------------------
  // SHEET 2: Detailed E2E Test Cases
  // --------------------------------------------------------------------------
  const wsDetails = workbook.addWorksheet('E2E Test Results');
  wsDetails.views = [{ state: 'frozen', ySplit: 3, showGridLines: true }];

  wsDetails.mergeCells('A1:H1');
  const detTitle = wsDetails.getCell('A1');
  detTitle.value = 'OrphaAI End-to-End Selenium Test Execution Matrix';
  detTitle.font = { name: 'Calibri', size: 14, bold: true, color: { argb: 'FF06182B' } };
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
      item.errorMsg || item.details || 'Verified in live browser session',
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

  // --------------------------------------------------------------------------
  // SHEET 3: End-to-End Application Coverage Matrix
  // --------------------------------------------------------------------------
  const wsCov = workbook.addWorksheet('Feature Coverage');
  wsCov.views = [{ showGridLines: true }];
  wsCov.mergeCells('A1:E1');
  wsCov.getCell('A1').value = 'OrphaAI Complete Web Workflow Coverage';
  wsCov.getCell('A1').font = { name: 'Calibri', size: 14, bold: true, color: { argb: 'FF06182B' } };
  wsCov.getRow(1).height = 26;

  const covHeader = wsCov.getRow(3);
  covHeader.values = ['Application Area', 'Screens / Components Covered', 'Executed Cases', 'Passed', 'Status'];
  styleHeaderRow(covHeader, 'FF0F6E56');

  const coverageDefs = [
    ['Home & Responsive Shell', 'TopHeaderBar, desktop-top-nav, HomeScreen KPIs, Mobile Bottom Tabs', 'Home & Navigation'],
    ['Auth Portal & Security', 'LoginScreen, AuthGate, Demo Login, Register, SQLi Defense, Sign Out', 'Authentication & Security'],
    ['Drug Repurposing Predictor', 'PredictScreen, DiseaseAutocomplete, Standard vs Repurposed, Dossier Modal, CSV Export', 'Drug Repurposing Predictor'],
    ['Tri-Partite Network', 'InteractionNetworkScreen, SVG Graph, Disease/Drug Modes, Filters, Zoom, Inspector', 'Interaction Network'],
    ['Drug & Disease Libraries', 'DrugLibraryScreen, DiseaseLibraryScreen, PubChem/KEGG Modals, Cross-Screen Flows', 'Drug & Disease Libraries'],
    ['OrphaAI Ollama Chatbot', 'CapsuleBotLauncher, Host Settings, Health Probe, /api/chat Response Flow', 'Ollama Chatbot UI'],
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

  // --------------------------------------------------------------------------
  // SHEET 4: Environment & Runtime Telemetry
  // --------------------------------------------------------------------------
  const wsEnv = workbook.addWorksheet('Environment & Runtime');
  wsEnv.views = [{ showGridLines: true }];
  const envHeader = wsEnv.getRow(1);
  envHeader.values = ['Property', 'Value'];
  styleHeaderRow(envHeader, 'FF06182B');

  const envRows = [
    ['Frontend Base URL', runSummary?.baseUrl || 'http://localhost:8081'],
    ['Backend API URL', runSummary?.apiUrl || 'http://127.0.0.1:5000/api/v1'],
    ['Browser / WebDriver', runSummary?.browser || 'Google Chrome (Selenium WebDriver)'],
    ['Headless Mode', String(runSummary?.headless ?? true)],
    ['Desktop Viewport', '1440 x 900'],
    ['Mobile Viewport', '390 x 844'],
    ['Node.js Version', runSummary?.nodeVersion || process.version],
    ['Platform OS', `${process.platform} (${process.arch})`],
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
    console.error(`[!] No Selenium results file found at ${DEFAULT_JSON_PATH}. Run "npm test" first.`);
    process.exit(1);
  }
  const summary = JSON.parse(fs.readFileSync(DEFAULT_JSON_PATH, 'utf8'));
  const out = await generateExcelReport(summary, DEFAULT_XLSX_PATH);
  console.log(`Excel E2E Analysis Report generated: ${out}`);
}

if (require.main === module) {
  runCli().catch((err) => {
    console.error('[!] Failed to generate Excel report:', err);
    process.exit(1);
  });
}

module.exports = { generateExcelReport, DEFAULT_JSON_PATH, DEFAULT_XLSX_PATH };
