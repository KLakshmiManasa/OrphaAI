import fs from 'fs';
import path from 'path';
import ExcelJS from 'exceljs';
import { APPIUM_CONFIG } from '../config/appium.config';
import { FullExecutionReport, TestExecutionRecord } from '../config/types';

function styleHeaderRow(row: ExcelJS.Row, bgArgb = 'FF06182B'): void {
  row.height = 24;
  row.eachCell((cell) => {
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgArgb } };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    };
  });
}

function styleDataCell(cell: ExcelJS.Cell, horizontal: 'left' | 'center' | 'right' = 'left'): void {
  cell.border = {
    top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
  };
  cell.font = { name: 'Calibri', size: 10, color: { argb: 'FF0F172A' } };
  cell.alignment = { vertical: 'middle', horizontal, wrapText: true };
}

function applyStatusStyle(cell: ExcelJS.Cell, status: string): void {
  if (status === 'PASSED' || status === 'PASS') {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD1FAE5' } };
    cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF065F46' } };
  } else if (status === 'FAILED' || status === 'FAIL' || status === 'BLOCKED') {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } };
    cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF991B1B' } };
  } else {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } };
    cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF92400E' } };
  }
}

function populateDetailedCasesSheet(
  ws: ExcelJS.Worksheet,
  title: string,
  records: TestExecutionRecord[],
  headerColor = 'FF06182B'
): void {
  ws.views = [{ state: 'frozen', ySplit: 3, showGridLines: true }];
  ws.mergeCells('A1:K1');
  const titleCell = ws.getCell('A1');
  titleCell.value = title;
  titleCell.font = { name: 'Calibri', size: 14, bold: true, color: { argb: 'FF06182B' } };
  ws.getRow(1).height = 28;

  const header = ws.getRow(3);
  header.values = [
    'Test ID',
    'Module',
    'Test Name',
    'Priority',
    'Status',
    'Pass/Fail',
    'Execution Time',
    'Retries',
    'Expected Result',
    'Actual Result',
    'Screenshot / Log Reference',
  ];
  styleHeaderRow(header, headerColor);

  records.forEach((r, idx) => {
    const row = ws.getRow(4 + idx);
    row.values = [
      r.testCaseId,
      r.module,
      r.testName,
      r.priority,
      r.status,
      r.passFail,
      `${r.executionTimeMs} ms`,
      r.retries,
      r.expectedResult,
      r.actualResult,
      r.screenshotPath || r.deviceLogPath || '-',
    ];
    row.height = 21;
    row.eachCell((cell, col) => {
      styleDataCell(
        cell,
        col === 1 || col === 4 || col === 5 || col === 6 || col === 7 || col === 8 ? 'center' : 'left'
      );
      if (col === 5 || col === 6) {
        applyStatusStyle(cell, r.status);
      } else if (idx % 2 === 1) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
      }
    });
  });

  ws.columns = [
    { width: 16 },
    { width: 24 },
    { width: 46 },
    { width: 12 },
    { width: 12 },
    { width: 12 },
    { width: 15 },
    { width: 10 },
    { width: 38 },
    { width: 42 },
    { width: 36 },
  ];
}

export async function generateAllExcelReports(
  report: FullExecutionReport,
  excelDir = APPIUM_CONFIG.paths.excelDir
): Promise<{
  automationReportPath: string;
  passedReportPath: string;
  failedReportPath: string;
  summaryReportPath: string;
}> {
  fs.mkdirSync(excelDir, { recursive: true });

  const passedRecords = report.results.filter((r) => r.status === 'PASSED');
  const failedRecords = report.results.filter((r) => r.status === 'FAILED' || r.status === 'BLOCKED');
  const skippedRecords = report.results.filter((r) => r.status === 'SKIPPED');

  // 1. Master 7-Sheet Automation_Test_Report.xlsx
  const mainWb = new ExcelJS.Workbook();
  mainWb.creator = 'OrphaAI Appium TypeScript Framework';
  mainWb.created = new Date();

  // Sheet 1: Executed Test Cases
  populateDetailedCasesSheet(
    mainWb.addWorksheet('Executed Test Cases'),
    `OrphaAI Android Appium Executed Test Cases (${report.results.length} Cases)`,
    report.results,
    'FF06182B'
  );

  // Sheet 2: Passed Tests
  populateDetailedCasesSheet(
    mainWb.addWorksheet('Passed Tests'),
    `Passed Test Cases (${passedRecords.length})`,
    passedRecords,
    'FF065F46'
  );

  // Sheet 3: Failed Tests
  populateDetailedCasesSheet(
    mainWb.addWorksheet('Failed Tests'),
    `Failed & Blocked Test Cases (${failedRecords.length})`,
    failedRecords,
    'FF991B1B'
  );

  // Sheet 4: Skipped Tests
  populateDetailedCasesSheet(
    mainWb.addWorksheet('Skipped Tests'),
    `Skipped Test Cases (${skippedRecords.length})`,
    skippedRecords,
    'FF92400E'
  );

  // Sheet 5: Execution Metrics
  const wsMetrics = mainWb.addWorksheet('Execution Metrics');
  wsMetrics.views = [{ showGridLines: true }];
  wsMetrics.mergeCells('A1:C1');
  wsMetrics.getCell('A1').value = 'Android Appium Execution Metrics & Device Metadata';
  wsMetrics.getCell('A1').font = { name: 'Calibri', size: 14, bold: true, color: { argb: 'FF06182B' } };
  wsMetrics.getRow(1).height = 28;
  const mh = wsMetrics.getRow(3);
  mh.values = ['Metric / Property', 'Value', 'Benchmark / Notes'];
  styleHeaderRow(mh, 'FF0F6E56');
  const mRows: Array<[string, string | number, string]> = [
    ['Build Number', report.environment.buildNumber, `Branch: ${report.environment.gitBranch} (${report.environment.gitCommit})`],
    ['Execution Date (UTC)', report.environment.executionDate, 'ISO-8601 UTC timestamp'],
    ['APK Version', `${report.environment.apkVersion} (code ${report.environment.apkVersionCode})`, report.environment.appPackage],
    ['Device / Android OS', `${report.environment.deviceName} / Android ${report.environment.androidVersion}`, `UDID: ${report.environment.udid} (API ${report.environment.apiLevel})`],
    ['Total Test Cases', report.metrics.totalTests, 'Full modular suite catalog'],
    ['Executed', report.metrics.executed, 'Passed + Failed'],
    ['Passed', report.metrics.passed, 'Verified UI & API assertions'],
    ['Failed', report.metrics.failed, report.metrics.failed === 0 ? 'Zero failures' : 'See Failed Tests sheet'],
    ['Skipped', report.metrics.skipped, 'Intentional skips'],
    ['Blocked', report.metrics.blocked, 'Infrastructure/prerequisite blocks'],
    ['Pass Percentage', `${report.metrics.passPercentage}%`, `Required >= ${APPIUM_CONFIG.minPassPercentage}%`],
    ['Fail Percentage', `${report.metrics.failPercentage}%`, ''],
    ['Critical Failures', `${report.metrics.criticalFailed} / ${report.metrics.criticalTotal} (${report.metrics.criticalFailureRatePct}%)`, `Allowed <= ${APPIUM_CONFIG.maxCriticalFailurePct}%`],
    ['Total Execution Duration', `${(report.metrics.totalDurationMs / 1000).toFixed(2)} s`, `${report.metrics.totalDurationMs} ms`],
    ['Average Case Latency', `${report.metrics.avgDurationMs} ms`, `Min ${report.metrics.minDurationMs} ms / Max ${report.metrics.maxDurationMs} ms`],
    ['CI Quality Gate', report.metrics.qualityGatePassed ? 'PASSED' : 'FAILED', report.metrics.gateFailureReasons.join('; ') || 'All thresholds satisfied'],
  ];
  mRows.forEach((vals, idx) => {
    const r = wsMetrics.getRow(4 + idx);
    r.values = vals;
    r.height = 20;
    r.eachCell((cell, col) => {
      styleDataCell(cell, col === 2 ? 'center' : 'left');
      if (col <= 2) cell.font = { name: 'Calibri', size: 10, bold: true };
    });
  });
  wsMetrics.columns = [{ width: 30 }, { width: 32 }, { width: 48 }];

  // Sheet 6: Defect Summary
  const wsDefects = mainWb.addWorksheet('Defect Summary');
  wsDefects.views = [{ showGridLines: true }];
  wsDefects.mergeCells('A1:G1');
  wsDefects.getCell('A1').value = 'Defect & Failure Triage Summary';
  wsDefects.getCell('A1').font = { name: 'Calibri', size: 14, bold: true, color: { argb: 'FF991B1B' } };
  wsDefects.getRow(1).height = 28;
  const dh = wsDefects.getRow(3);
  dh.values = ['Test ID', 'Module', 'Priority', 'Failure Reason', 'Stack Trace Snippet', 'Screenshot Path', 'Logcat / Appium Log'];
  styleHeaderRow(dh, 'FF991B1B');
  if (failedRecords.length === 0) {
    const r = wsDefects.getRow(4);
    r.values = ['NONE', 'All Modules', '-', 'No defects recorded in this execution run', '-', '-', '-'];
    r.eachCell((cell) => styleDataCell(cell, 'center'));
  } else {
    failedRecords.forEach((f, idx) => {
      const r = wsDefects.getRow(4 + idx);
      r.values = [
        f.testCaseId,
        f.module,
        f.priority,
        f.failureReason || f.actualResult,
        (f.stackTrace || '').slice(0, 300),
        f.screenshotPath || f.deviceScreenshotPath || '-',
        f.deviceLogPath || f.appiumLogPath || '-',
      ];
      r.height = 24;
      r.eachCell((cell, col) => styleDataCell(cell, col <= 3 ? 'center' : 'left'));
    });
  }
  wsDefects.columns = [
    { width: 16 },
    { width: 22 },
    { width: 12 },
    { width: 40 },
    { width: 46 },
    { width: 34 },
    { width: 34 },
  ];

  // Sheet 7: Pass Rate Summary
  const wsPassRate = mainWb.addWorksheet('Pass Rate Summary');
  wsPassRate.views = [{ showGridLines: true }];
  wsPassRate.mergeCells('A1:I1');
  wsPassRate.getCell('A1').value = 'Module-Wise Pass Rate & Performance Breakdown';
  wsPassRate.getCell('A1').font = { name: 'Calibri', size: 14, bold: true, color: { argb: 'FF06182B' } };
  wsPassRate.getRow(1).height = 28;
  const ph = wsPassRate.getRow(3);
  ph.values = ['Module', 'Total', 'Executed', 'Passed', 'Failed', 'Skipped', 'Blocked', 'Pass Rate (%)', 'Avg Duration (ms)'];
  styleHeaderRow(ph, 'FF06182B');
  report.moduleBreakdown.forEach((m, idx) => {
    const r = wsPassRate.getRow(4 + idx);
    r.values = [
      m.module,
      m.total,
      m.executed,
      m.passed,
      m.failed,
      m.skipped,
      m.blocked,
      `${m.passRatePct}%`,
      m.avgDurationMs,
    ];
    r.height = 20;
    r.eachCell((cell, col) => {
      styleDataCell(cell, col === 1 ? 'left' : 'center');
      if (col === 4 && m.passed > 0) applyStatusStyle(cell, 'PASSED');
      if (col === 5 && m.failed > 0) applyStatusStyle(cell, 'FAILED');
    });
  });
  wsPassRate.columns = [
    { width: 28 },
    { width: 10 },
    { width: 11 },
    { width: 10 },
    { width: 10 },
    { width: 10 },
    { width: 10 },
    { width: 15 },
    { width: 18 },
  ];

  const automationReportPath = path.join(excelDir, 'Automation_Test_Report.xlsx');
  await mainWb.xlsx.writeFile(automationReportPath);

  // 2. Passed_Test_Cases.xlsx
  const passedWb = new ExcelJS.Workbook();
  populateDetailedCasesSheet(
    passedWb.addWorksheet('Passed Test Cases'),
    `OrphaAI Android Passed Test Cases (${passedRecords.length})`,
    passedRecords,
    'FF065F46'
  );
  const passedReportPath = path.join(excelDir, 'Passed_Test_Cases.xlsx');
  await passedWb.xlsx.writeFile(passedReportPath);

  // 3. Failed_Test_Cases.xlsx
  const failedWb = new ExcelJS.Workbook();
  populateDetailedCasesSheet(
    failedWb.addWorksheet('Failed Test Cases'),
    `OrphaAI Android Failed & Blocked Test Cases (${failedRecords.length})`,
    failedRecords,
    'FF991B1B'
  );
  const failedReportPath = path.join(excelDir, 'Failed_Test_Cases.xlsx');
  await failedWb.xlsx.writeFile(failedReportPath);

  // 4. Execution_Summary.xlsx
  const summaryWb = new ExcelJS.Workbook();
  const wsSum = summaryWb.addWorksheet('Execution Summary');
  wsSum.mergeCells('A1:C1');
  wsSum.getCell('A1').value = 'OrphaAI Android E2E Execution Summary';
  wsSum.getCell('A1').font = { name: 'Calibri', size: 15, bold: true, color: { argb: 'FF06182B' } };
  wsSum.getRow(1).height = 28;
  const sh = wsSum.getRow(3);
  sh.values = ['Metric', 'Value', 'Details'];
  styleHeaderRow(sh, 'FF06182B');
  mRows.forEach((vals, idx) => {
    const r = wsSum.getRow(4 + idx);
    r.values = vals;
    r.height = 20;
    r.eachCell((cell, col) => styleDataCell(cell, col === 2 ? 'center' : 'left'));
  });
  wsSum.columns = [{ width: 30 }, { width: 30 }, { width: 48 }];

  const wsMod = summaryWb.addWorksheet('Module Breakdown');
  const modH = wsMod.getRow(1);
  modH.values = ['Module', 'Total', 'Executed', 'Passed', 'Failed', 'Skipped', 'Pass Rate (%)'];
  styleHeaderRow(modH, 'FF0F6E56');
  report.moduleBreakdown.forEach((m, idx) => {
    const r = wsMod.getRow(2 + idx);
    r.values = [m.module, m.total, m.executed, m.passed, m.failed, m.skipped, `${m.passRatePct}%`];
    r.height = 20;
    r.eachCell((cell, col) => styleDataCell(cell, col === 1 ? 'left' : 'center'));
  });
  wsMod.columns = [
    { width: 28 },
    { width: 10 },
    { width: 11 },
    { width: 10 },
    { width: 10 },
    { width: 10 },
    { width: 15 },
  ];

  const summaryReportPath = path.join(excelDir, 'Execution_Summary.xlsx');
  await summaryWb.xlsx.writeFile(summaryReportPath);

  return {
    automationReportPath,
    passedReportPath,
    failedReportPath,
    summaryReportPath,
  };
}
