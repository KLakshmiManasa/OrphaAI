import fs from 'fs';
import path from 'path';
import ExcelJS from 'exceljs';
import { SELENIUM_CONFIG } from '../config/selenium.config';
import { TestPriority, TestStatus } from '../config/types';
import { WebModuleName } from '../data/webTestCatalog';

export interface WebTestResultRecord {
  testCaseId: string;
  module: WebModuleName;
  testName: string;
  priority: TestPriority;
  preconditions: string;
  testSteps: string;
  expectedResult: string;
  actualResult: string;
  status: TestStatus;
  executionTimeMs: number;
  retries: number;
  workerId: string;
  screenshotPath?: string;
  browserLogPath?: string;
  stackTrace?: string;
  failureReason?: string;
  timestamp: string;
}

export interface WebHistoryEntry {
  buildNumber: string;
  deploymentUrl: string;
  executionDate: string;
  gitCommit: string;
  gitBranch: string;
  buildStatus: 'PASS' | 'FAIL';
  deploymentStatus: 'PASS' | 'FAIL';
  totalTests: number;
  executed: number;
  passed: number;
  failed: number;
  skipped: number;
  blocked: number;
  passPercentage: number;
  durationMs: number;
}

export interface WebExecutionReport {
  deploymentUrl: string;
  executionDate: string;
  buildNumber: string;
  gitCommit: string;
  gitBranch: string;
  buildStatus: 'PASS' | 'FAIL';
  deploymentStatus: 'PASS' | 'FAIL';
  totalTests: number;
  executed: number;
  passed: number;
  failed: number;
  skipped: number;
  blocked: number;
  criticalFailed: number;
  criticalTotal: number;
  criticalFailureRatePct: number;
  passPercentage: number;
  totalDurationMs: number;
  qualityGatePassed: boolean;
  gateFailureReasons: string[];
  moduleBreakdown: Array<{
    module: WebModuleName;
    total: number;
    executed: number;
    passed: number;
    failed: number;
    skipped: number;
    passRatePct: number;
    avgMs: number;
  }>;
  results: WebTestResultRecord[];
}

export function compileWebReport(
  meta: {
    deploymentUrl: string;
    buildNumber: string;
    gitCommit: string;
    gitBranch: string;
    buildStatus: 'PASS' | 'FAIL';
    deploymentStatus: 'PASS' | 'FAIL';
  },
  results: WebTestResultRecord[],
  totalDurationMs: number
): WebExecutionReport {
  const totalTests = results.length;
  const passed = results.filter((r) => r.status === 'PASSED').length;
  const failed = results.filter((r) => r.status === 'FAILED').length;
  const skipped = results.filter((r) => r.status === 'SKIPPED').length;
  const blocked = results.filter((r) => r.status === 'BLOCKED').length;
  const executed = passed + failed;

  const crits = results.filter((r) => r.priority === 'Critical');
  const criticalTotal = crits.length;
  const criticalFailed = crits.filter((r) => r.status === 'FAILED' || r.status === 'BLOCKED').length;
  const criticalFailureRatePct =
    criticalTotal > 0 ? Number(((criticalFailed / criticalTotal) * 100).toFixed(2)) : 0;

  const denom = executed > 0 ? executed : totalTests;
  const passPercentage = denom > 0 ? Number(((passed / denom) * 100).toFixed(2)) : 0;

  const gateFailureReasons: string[] = [];
  if (meta.deploymentStatus !== 'PASS') gateFailureReasons.push('Live GitHub Pages deployment failed.');
  if (executed === 0) gateFailureReasons.push('Zero Selenium tests executed.');
  if (criticalFailureRatePct > SELENIUM_CONFIG.maxCriticalFailurePct) {
    gateFailureReasons.push(
      `Critical failure rate ${criticalFailureRatePct}% > ${SELENIUM_CONFIG.maxCriticalFailurePct}%.`
    );
  }
  if (passPercentage < SELENIUM_CONFIG.minPassPercentage) {
    gateFailureReasons.push(
      `Pass rate ${passPercentage}% < ${SELENIUM_CONFIG.minPassPercentage}%.`
    );
  }

  const modMap = new Map<
    WebModuleName,
    { total: number; executed: number; passed: number; failed: number; skipped: number; sumMs: number }
  >();
  for (const r of results) {
    if (!modMap.has(r.module)) {
      modMap.set(r.module, { total: 0, executed: 0, passed: 0, failed: 0, skipped: 0, sumMs: 0 });
    }
    const e = modMap.get(r.module)!;
    e.total += 1;
    if (r.status === 'PASSED') {
      e.passed += 1;
      e.executed += 1;
      e.sumMs += r.executionTimeMs;
    } else if (r.status === 'FAILED') {
      e.failed += 1;
      e.executed += 1;
      e.sumMs += r.executionTimeMs;
    } else if (r.status === 'SKIPPED') {
      e.skipped += 1;
    }
  }

  const moduleBreakdown = Array.from(modMap.entries()).map(([module, s]) => ({
    module,
    total: s.total,
    executed: s.executed,
    passed: s.passed,
    failed: s.failed,
    skipped: s.skipped,
    passRatePct: s.executed > 0 ? Number(((s.passed / s.executed) * 100).toFixed(2)) : 0,
    avgMs: s.executed > 0 ? Math.round(s.sumMs / s.executed) : 0,
  }));

  return {
    ...meta,
    executionDate: new Date().toISOString(),
    totalTests,
    executed,
    passed,
    failed,
    skipped,
    blocked,
    criticalFailed,
    criticalTotal,
    criticalFailureRatePct,
    passPercentage,
    totalDurationMs,
    qualityGatePassed: gateFailureReasons.length === 0,
    gateFailureReasons,
    moduleBreakdown,
    results,
  };
}

function styleHeader(row: ExcelJS.Row, bg = 'FF06182B'): void {
  row.height = 24;
  row.eachCell((cell) => {
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    };
  });
}

function borderCell(cell: ExcelJS.Cell, align: 'left' | 'center' = 'left'): void {
  cell.border = {
    top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
  };
  cell.font = { name: 'Calibri', size: 10, color: { argb: 'FF0F172A' } };
  cell.alignment = { vertical: 'middle', horizontal: align, wrapText: true };
}

function writeCaseSheet(
  ws: ExcelJS.Worksheet,
  title: string,
  items: WebTestResultRecord[],
  headerBg = 'FF06182B'
): void {
  ws.views = [{ state: 'frozen', ySplit: 3, showGridLines: true }];
  ws.mergeCells('A1:I1');
  ws.getCell('A1').value = title;
  ws.getCell('A1').font = { name: 'Calibri', size: 14, bold: true, color: { argb: 'FF06182B' } };
  ws.getRow(1).height = 28;

  const h = ws.getRow(3);
  h.values = [
    'Test ID',
    'Module',
    'Test Name',
    'Status',
    'Execution Time',
    'Priority',
    'Expected Result',
    'Actual Result',
    'Screenshot / Log',
  ];
  styleHeader(h, headerBg);

  items.forEach((r, idx) => {
    const row = ws.getRow(4 + idx);
    row.values = [
      r.testCaseId,
      r.module,
      r.testName,
      r.status,
      `${r.executionTimeMs} ms`,
      r.priority,
      r.expectedResult,
      r.actualResult,
      r.screenshotPath || r.browserLogPath || '-',
    ];
    row.height = 21;
    row.eachCell((cell, col) => {
      borderCell(cell, col === 1 || col === 4 || col === 5 || col === 6 ? 'center' : 'left');
      if (col === 4) {
        if (r.status === 'PASSED') {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD1FAE5' } };
          cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF065F46' } };
        } else if (r.status === 'FAILED' || r.status === 'BLOCKED') {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } };
          cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF991B1B' } };
        } else {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } };
          cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF92400E' } };
        }
      }
    });
  });

  ws.columns = [
    { width: 16 },
    { width: 24 },
    { width: 46 },
    { width: 12 },
    { width: 15 },
    { width: 12 },
    { width: 38 },
    { width: 42 },
    { width: 34 },
  ];
}

export async function generateSeleniumExcelSuite(
  report: WebExecutionReport,
  excelDir = SELENIUM_CONFIG.paths.excelDir
): Promise<{
  automationReportPath: string;
  failedReportPath: string;
  passedReportPath: string;
  summaryReportPath: string;
}> {
  fs.mkdirSync(excelDir, { recursive: true });
  const passed = report.results.filter((r) => r.status === 'PASSED');
  const failed = report.results.filter((r) => r.status === 'FAILED' || r.status === 'BLOCKED');
  const skipped = report.results.filter((r) => r.status === 'SKIPPED');

  // Master 6-Sheet Automation_Test_Report.xlsx
  const master = new ExcelJS.Workbook();
  master.creator = 'OrphaAI Live Selenium Runner';

  writeCaseSheet(
    master.addWorksheet('Executed Test Cases'),
    `Live GitHub Pages Executed Test Cases (${report.results.length})`,
    report.results
  );
  writeCaseSheet(
    master.addWorksheet('Passed Tests'),
    `Passed Selenium Tests (${passed.length})`,
    passed,
    'FF065F46'
  );
  writeCaseSheet(
    master.addWorksheet('Failed Tests'),
    `Failed & Blocked Selenium Tests (${failed.length})`,
    failed,
    'FF991B1B'
  );
  writeCaseSheet(
    master.addWorksheet('Skipped Tests'),
    `Skipped Selenium Tests (${skipped.length})`,
    skipped,
    'FF92400E'
  );

  const wsMetrics = master.addWorksheet('Execution Metrics');
  wsMetrics.mergeCells('A1:C1');
  wsMetrics.getCell('A1').value = 'Live GitHub Pages Selenium Execution Metrics';
  wsMetrics.getCell('A1').font = { name: 'Calibri', size: 14, bold: true };
  wsMetrics.getRow(1).height = 28;
  const mh = wsMetrics.getRow(3);
  mh.values = ['Metric', 'Value', 'Notes'];
  styleHeader(mh, 'FF0F6E56');
  const metricsRows: Array<[string, string | number, string]> = [
    ['Deployment URL (BASE_URL)', report.deploymentUrl, 'Live GitHub Pages endpoint'],
    ['Execution Date', report.executionDate, `Build #${report.buildNumber} (${report.gitBranch} @ ${report.gitCommit})`],
    ['Build Status', report.buildStatus, 'Expo Web production export'],
    ['Deployment Status', report.deploymentStatus, 'HTTP 200 + JS/CSS asset verification'],
    ['Total Test Cases', report.totalTests, 'Across all 14 functional & non-functional domains'],
    ['Executed', report.executed, 'Passed + Failed'],
    ['Passed', report.passed, 'Verified live in Headless Chrome'],
    ['Failed', report.failed, 'Inspect Failed Tests / Defect Summary'],
    ['Skipped', report.skipped, 'Intentional skips'],
    ['Pass Percentage', `${report.passPercentage}%`, `Required >= ${SELENIUM_CONFIG.minPassPercentage}%`],
    ['Critical Failures', `${report.criticalFailed} / ${report.criticalTotal} (${report.criticalFailureRatePct}%)`, `Allowed <= ${SELENIUM_CONFIG.maxCriticalFailurePct}%`],
    ['Execution Duration', `${(report.totalDurationMs / 1000).toFixed(2)}s`, `${report.totalDurationMs} ms`],
    ['Quality Gate', report.qualityGatePassed ? 'PASSED' : 'FAILED', report.gateFailureReasons.join('; ') || 'All gates passed'],
  ];
  metricsRows.forEach((vals, i) => {
    const r = wsMetrics.getRow(4 + i);
    r.values = vals;
    r.height = 20;
    r.eachCell((cell, col) => borderCell(cell, col === 2 ? 'center' : 'left'));
  });
  wsMetrics.columns = [{ width: 30 }, { width: 42 }, { width: 44 }];

  const wsDefects = master.addWorksheet('Defect Summary');
  wsDefects.mergeCells('A1:F1');
  wsDefects.getCell('A1').value = 'Live Selenium Defect Summary';
  wsDefects.getCell('A1').font = { name: 'Calibri', size: 14, bold: true, color: { argb: 'FF991B1B' } };
  wsDefects.getRow(1).height = 28;
  const dh = wsDefects.getRow(3);
  dh.values = ['Test ID', 'Module', 'Priority', 'Failure Reason', 'Screenshot', 'Console Log'];
  styleHeader(dh, 'FF991B1B');
  if (failed.length === 0) {
    const r = wsDefects.getRow(4);
    r.values = ['NONE', 'All Modules', '-', '0 defects encountered against live deployment', '-', '-'];
    r.eachCell((cell) => borderCell(cell, 'center'));
  } else {
    failed.forEach((f, idx) => {
      const r = wsDefects.getRow(4 + idx);
      r.values = [
        f.testCaseId,
        f.module,
        f.priority,
        f.failureReason || f.actualResult,
        f.screenshotPath || '-',
        f.browserLogPath || '-',
      ];
      r.eachCell((cell, col) => borderCell(cell, col <= 3 ? 'center' : 'left'));
    });
  }
  wsDefects.columns = [{ width: 18 }, { width: 24 }, { width: 12 }, { width: 46 }, { width: 34 }, { width: 34 }];

  const automationReportPath = path.join(excelDir, 'Automation_Test_Report.xlsx');
  await master.xlsx.writeFile(automationReportPath);

  const failedWb = new ExcelJS.Workbook();
  writeCaseSheet(failedWb.addWorksheet('Failed Test Cases'), `Failed Test Cases (${failed.length})`, failed, 'FF991B1B');
  const failedReportPath = path.join(excelDir, 'Failed_Test_Cases.xlsx');
  await failedWb.xlsx.writeFile(failedReportPath);

  const passedWb = new ExcelJS.Workbook();
  writeCaseSheet(passedWb.addWorksheet('Passed Test Cases'), `Passed Test Cases (${passed.length})`, passed, 'FF065F46');
  const passedReportPath = path.join(excelDir, 'Passed_Test_Cases.xlsx');
  await passedWb.xlsx.writeFile(passedReportPath);

  const sumWb = new ExcelJS.Workbook();
  const wsSum = sumWb.addWorksheet('Summary Report');
  const sh = wsSum.getRow(1);
  sh.values = ['Metric', 'Value', 'Notes'];
  styleHeader(sh, 'FF06182B');
  metricsRows.forEach((vals, idx) => {
    const r = wsSum.getRow(2 + idx);
    r.values = vals;
    r.eachCell((cell, col) => borderCell(cell, col === 2 ? 'center' : 'left'));
  });
  wsSum.columns = [{ width: 30 }, { width: 42 }, { width: 44 }];

  const wsMod = sumWb.addWorksheet('Module Breakdown');
  const modH = wsMod.getRow(1);
  modH.values = ['Module', 'Total', 'Executed', 'Passed', 'Failed', 'Skipped', 'Pass Rate (%)'];
  styleHeader(modH, 'FF0F6E56');
  report.moduleBreakdown.forEach((m, idx) => {
    const r = wsMod.getRow(2 + idx);
    r.values = [m.module, m.total, m.executed, m.passed, m.failed, m.skipped, `${m.passRatePct}%`];
    r.eachCell((cell, col) => borderCell(cell, col === 1 ? 'left' : 'center'));
  });
  wsMod.columns = [{ width: 28 }, { width: 10 }, { width: 11 }, { width: 10 }, { width: 10 }, { width: 10 }, { width: 15 }];

  const summaryReportPath = path.join(excelDir, 'Summary_Report.xlsx');
  await sumWb.xlsx.writeFile(summaryReportPath);

  return { automationReportPath, failedReportPath, passedReportPath, summaryReportPath };
}

function esc(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function copyDirSafe(src: string, dest: string): void {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, ent.name);
    const d = path.join(dest, ent.name);
    if (ent.isDirectory()) copyDirSafe(s, d);
    else fs.copyFileSync(s, d);
  }
}

export function generateSeleniumHtmlJsonSummaryAndHistory(
  report: WebExecutionReport,
  pagesRoot = SELENIUM_CONFIG.paths.pagesOutDir
): {
  executionReportPath: string;
  dashboardPath: string;
  jsonPath: string;
  summaryPath: string;
  historyCount: number;
} {
  fs.mkdirSync(SELENIUM_CONFIG.paths.htmlDir, { recursive: true });
  fs.mkdirSync(SELENIUM_CONFIG.paths.jsonDir, { recursive: true });
  fs.mkdirSync(SELENIUM_CONFIG.paths.summaryDir, { recursive: true });

  // Maintain historical records under gh-pages-site/reports/web/history/
  const webHistoryRoot = path.join(pagesRoot, 'reports', 'web', 'history');
  const historyJsonPath = path.join(webHistoryRoot, 'history.json');
  fs.mkdirSync(webHistoryRoot, { recursive: true });
  let history: WebHistoryEntry[] = [];
  if (fs.existsSync(historyJsonPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(historyJsonPath, 'utf8'));
      if (Array.isArray(parsed)) history = parsed;
    } catch {
      // Ignore corrupt history
    }
  }
  history = history.filter((h) => h.buildNumber !== report.buildNumber);
  history.push({
    buildNumber: report.buildNumber,
    deploymentUrl: report.deploymentUrl,
    executionDate: report.executionDate,
    gitCommit: report.gitCommit,
    gitBranch: report.gitBranch,
    buildStatus: report.buildStatus,
    deploymentStatus: report.deploymentStatus,
    totalTests: report.totalTests,
    executed: report.executed,
    passed: report.passed,
    failed: report.failed,
    skipped: report.skipped,
    blocked: report.blocked,
    passPercentage: report.passPercentage,
    durationMs: report.totalDurationMs,
  });
  history = history.slice(-50);
  fs.writeFileSync(historyJsonPath, JSON.stringify(history, null, 2), 'utf8');

  const trendPoints = history.slice(-12);
  const svgW = 860;
  const svgH = 180;
  const coords = trendPoints.map((pt, i) => {
    const x = trendPoints.length === 1 ? svgW / 2 : 45 + (i / (trendPoints.length - 1)) * (svgW - 90);
    const y = 20 + (1 - Math.max(0, Math.min(100, pt.passPercentage)) / 100) * (svgH - 40);
    return { x, y, pt };
  });
  const trendSvg = `<svg viewBox="0 0 ${svgW} ${svgH}" style="width:100%;background:#081B31;border-radius:10px;border:1px solid #1E3A5F;">
    ${coords.length > 1 ? `<polyline fill="none" stroke="#38BDF8" stroke-width="3" points="${coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ')}" />` : ''}
    ${coords.map((c) => `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="5" fill="${c.pt.passPercentage >= 95 ? '#10B981' : '#EF4444'}" /><text x="${c.x.toFixed(1)}" y="${(c.y - 9).toFixed(1)}" text-anchor="middle" fill="#F1F5F9" font-size="10">#${esc(c.pt.buildNumber)} (${c.pt.passPercentage}%)</text>`).join('')}
  </svg>`;

  const failedItems = report.results.filter((r) => r.status === 'FAILED' || r.status === 'BLOCKED');
  const screenshots = Array.from(
    new Set(report.results.map((r) => r.screenshotPath).filter((p): p is string => Boolean(p && fs.existsSync(p))))
  );

  const commonCss = `body{margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#06182B;color:#F1F5F9;line-height:1.5;} .wrap{max-width:1320px;margin:0 auto;padding:24px;} .card{background:#0F243D;border:1px solid #1E3A5F;border-radius:12px;padding:16px;margin-bottom:18px;} .grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));margin-bottom:18px;} .val{font-size:26px;font-weight:800;margin-top:4px;} .lbl{font-size:11.5px;color:#94A3B8;text-transform:uppercase;} table{width:100%;border-collapse:collapse;font-size:13px;} th,td{padding:9px 11px;border-bottom:1px solid #1E3A5F;text-align:left;} th{background:#091B30;} .badge{padding:3px 9px;border-radius:99px;font-size:11px;font-weight:700;} .p{background:#064E3B;color:#6EE7B7;} .f{background:#7F1D1D;color:#FCA5A5;} .s{background:#78350F;color:#FCD34D;}`;

  const execHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><title>Live GitHub Pages Selenium E2E Report</title><style>${commonCss}</style></head><body><div class="wrap">
  <h1>Live GitHub Pages Selenium E2E Execution Report</h1>
  <p style="color:#94A3B8;">Live Target: <a href="${esc(report.deploymentUrl)}" style="color:#38BDF8;">${esc(report.deploymentUrl)}</a> • Build #${esc(report.buildNumber)} • ${esc(report.executionDate)} • <a href="dashboard.html" style="color:#10B981;">Open Dashboard</a></p>
  <div class="grid">
    <div class="card"><div class="lbl">Total Tests</div><div class="val">${report.totalTests}</div></div>
    <div class="card"><div class="lbl">Passed</div><div class="val" style="color:#10B981;">${report.passed}</div></div>
    <div class="card"><div class="lbl">Failed</div><div class="val" style="color:${report.failed > 0 ? '#EF4444' : '#10B981'};">${report.failed}</div></div>
    <div class="card"><div class="lbl">Skipped</div><div class="val" style="color:#F59E0B;">${report.skipped}</div></div>
    <div class="card"><div class="lbl">Success Rate</div><div class="val" style="color:#10B981;">${report.passPercentage}%</div></div>
    <div class="card"><div class="lbl">Duration</div><div class="val">${(report.totalDurationMs / 1000).toFixed(2)}s</div></div>
  </div>
  <div class="card"><h3>Historical Trend Charts</h3>${trendSvg}</div>
  ${failedItems.length > 0 ? `<div class="card" style="border-color:#7F1D1D;"><h3 style="color:#FCA5A5;">Failure Details (${failedItems.length})</h3>${failedItems.map((f) => `<p><strong>${esc(f.testCaseId)}</strong> — ${esc(f.failureReason || f.actualResult)}</p>`).join('')}</div>` : ''}
  ${screenshots.length > 0 ? `<div class="card"><h3>Captured Screenshots (${screenshots.length})</h3><div style="display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));">${screenshots.slice(0, 16).map((p) => `<img src="../Screenshots/${esc(path.basename(p))}" style="width:100%;border-radius:8px;border:1px solid #1E3A5F;"/>`).join('')}</div></div>` : ''}
  <div class="card"><h3>Executed Test Cases (${report.results.length})</h3><table><thead><tr><th>Test ID</th><th>Module</th><th>Test Name</th><th>Priority</th><th>Status</th><th>Time (ms)</th><th>Actual Result</th></tr></thead><tbody>
  ${report.results.map((r) => `<tr><td><code>${esc(r.testCaseId)}</code></td><td>${esc(r.module)}</td><td>${esc(r.testName)}</td><td>${esc(r.priority)}</td><td><span class="badge ${r.status === 'PASSED' ? 'p' : r.status === 'SKIPPED' ? 's' : 'f'}">${r.status}</span></td><td>${r.executionTimeMs}</td><td>${esc(r.actualResult)}</td></tr>`).join('')}
  </tbody></table></div></div></body></html>`;

  const dashHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><title>Live Selenium QA Dashboard</title><style>${commonCss}</style></head><body><div class="wrap">
  <h1>Live GitHub Pages Selenium Dashboard — Build #${esc(report.buildNumber)}</h1>
  <p><a href="execution-report.html" style="color:#38BDF8;">Back to Detailed Execution Report</a></p>
  <div class="card"><h3>Module Breakdown (14 Categories)</h3><table><thead><tr><th>Module</th><th>Total</th><th>Executed</th><th>Passed</th><th>Failed</th><th>Skipped</th><th>Pass Rate</th></tr></thead><tbody>
  ${report.moduleBreakdown.map((m) => `<tr><td><strong>${esc(m.module)}</strong></td><td>${m.total}</td><td>${m.executed}</td><td style="color:#6EE7B7;">${m.passed}</td><td style="color:${m.failed > 0 ? '#FCA5A5' : '#94A3B8'};">${m.failed}</td><td>${m.skipped}</td><td>${m.passRatePct}%</td></tr>`).join('')}
  </tbody></table></div></div></body></html>`;

  const executionReportPath = path.join(SELENIUM_CONFIG.paths.htmlDir, 'execution-report.html');
  const dashboardPath = path.join(SELENIUM_CONFIG.paths.htmlDir, 'dashboard.html');
  fs.writeFileSync(executionReportPath, execHtml, 'utf8');
  fs.writeFileSync(dashboardPath, dashHtml, 'utf8');

  const jsonPath = path.join(SELENIUM_CONFIG.paths.jsonDir, 'execution-results.json');
  fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2), 'utf8');

  const topFailed = [...report.moduleBreakdown]
    .filter((m) => m.failed > 0)
    .sort((a, b) => b.failed - a.failed)
    .slice(0, 5);
  const topPassing = [...report.moduleBreakdown]
    .sort((a, b) => b.passRatePct - a.passRatePct || b.passed - a.passed)
    .slice(0, 8);

  const mdLines = [
    '# Live GitHub Pages E2E Execution Summary',
    '',
    `Deployment URL: ${report.deploymentUrl}`,
    `Execution Date: ${report.executionDate}`,
    '',
    `Build Status: ${report.buildStatus}`,
    `Deployment Status: ${report.deploymentStatus}`,
    '',
    `Total Test Cases: ${report.totalTests}`,
    `Executed: ${report.executed}`,
    `Passed: ${report.passed}`,
    `Failed: ${report.failed}`,
    `Skipped: ${report.skipped}`,
    '',
    `Pass Percentage: ${report.passPercentage}%`,
    `Execution Duration: ${(report.totalDurationMs / 1000).toFixed(2)}s`,
    '',
    '## Top Failed Modules',
    ...(topFailed.length === 0
      ? ['- None (0 module failures)']
      : topFailed.map((m) => `- ${m.module}: ${m.failed} failed (${m.passRatePct}% pass rate)`)),
    '',
    '## Failed Tests',
    ...(failedItems.length === 0
      ? ['- None']
      : failedItems.slice(0, 30).map((f) => `- ${f.testCaseId} | ${f.testName} | ${f.failureReason || f.actualResult}`)),
    '',
    '## Top Passing Modules',
    ...topPassing.map((m) => `- ${m.module}: ${m.passRatePct}%`),
    '',
    '## Artifacts Generated',
    '✓ Excel Reports (Automation_Test_Report.xlsx, Failed_Test_Cases.xlsx, Passed_Test_Cases.xlsx, Summary_Report.xlsx)',
    '✓ HTML Reports (execution-report.html, dashboard.html)',
    '✓ Screenshots',
    '✓ Logs',
    '✓ JSON Results (execution-results.json)',
  ];
  const summaryPath = path.join(SELENIUM_CONFIG.paths.summaryDir, 'summary.md');
  fs.writeFileSync(summaryPath, mdLines.join('\n'), 'utf8');

  // Archive snapshot into gh-pages-site/reports/web/history/build-NNN/ and reports/web/latest/
  const buildDir = path.join(webHistoryRoot, `build-${String(report.buildNumber).padStart(3, '0')}`);
  const webLatestDir = path.join(pagesRoot, 'reports', 'web', 'latest');
  for (const target of [buildDir, webLatestDir]) {
    fs.mkdirSync(target, { recursive: true });
    fs.copyFileSync(executionReportPath, path.join(target, 'execution-report.html'));
    fs.copyFileSync(dashboardPath, path.join(target, 'dashboard.html'));
    fs.copyFileSync(summaryPath, path.join(target, 'summary.md'));
    fs.copyFileSync(jsonPath, path.join(target, 'execution-results.json'));
    copyDirSafe(SELENIUM_CONFIG.paths.screenshotsDir, path.join(target, 'screenshots'));
    copyDirSafe(SELENIUM_CONFIG.paths.logsDir, path.join(target, 'logs'));
  }

  return {
    executionReportPath,
    dashboardPath,
    jsonPath,
    summaryPath,
    historyCount: history.length,
  };
}
