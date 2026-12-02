import fs from 'fs';
import path from 'path';
import { APPIUM_CONFIG } from '../config/appium.config';
import { FullExecutionReport } from '../config/types';

export function buildMarkdownSummary(
  report: FullExecutionReport,
  livePagesUrl?: string
): string {
  const { environment: env, metrics: m } = report;
  const passed = report.results.filter((r) => r.status === 'PASSED');
  const failed = report.results.filter((r) => r.status === 'FAILED' || r.status === 'BLOCKED');
  const skipped = report.results.filter((r) => r.status === 'SKIPPED');

  const lines: string[] = [
    '# Android Appium E2E Execution Summary',
    '',
    `Build Number: ${env.buildNumber}`,
    `Execution Date: ${env.executionDate}`,
    `Git Commit: ${env.gitCommit}`,
    `Branch: ${env.gitBranch}`,
    '',
    `APK Version: ${env.apkVersion} (code ${env.apkVersionCode})`,
    '',
    `Device: ${env.deviceName} (${env.udid})`,
    `Android Version: Android ${env.androidVersion} (API ${env.apiLevel})`,
    '',
    '## Execution Metrics',
    '',
    `Total Test Cases: ${m.totalTests}`,
    `Executed: ${m.executed}`,
    `Passed: ${m.passed}`,
    `Failed: ${m.failed}`,
    `Skipped: ${m.skipped}`,
    `Blocked: ${m.blocked}`,
    '',
    `Pass Percentage: ${m.passPercentage}%`,
    `Fail Percentage: ${m.failPercentage}%`,
    `Quality Gate: ${m.qualityGatePassed ? 'PASSED (>= 95% pass, <= 5% critical failures)' : 'FAILED — ' + m.gateFailureReasons.join('; ')}`,
    '',
    `Execution Duration: ${(m.totalDurationMs / 1000).toFixed(2)}s`,
    '',
  ];

  if (livePagesUrl) {
    lines.push(`**Live HTML Report:** ${livePagesUrl}`, '');
  }

  lines.push('## Module Pass/Fail Breakdown', '', '| Module | Total | Executed | Passed | Failed | Skipped | Pass Rate |', '| :--- | :---: | :---: | :---: | :---: | :---: | :---: |');
  for (const mod of report.moduleBreakdown) {
    lines.push(
      `| ${mod.module} | ${mod.total} | ${mod.executed} | ${mod.passed} | ${mod.failed} | ${mod.skipped} | ${mod.passRatePct}% |`
    );
  }
  lines.push('');

  lines.push('## VALID TEST CASE SUMMARY', '');
  lines.push(`### PASSED TESTS (${passed.length})`, '');
  for (const r of passed.slice(0, 60)) {
    lines.push(`✓ ${r.testCaseId} - ${r.testName}`);
  }
  if (passed.length > 60) {
    lines.push(`... and ${passed.length - 60} more passed test cases (see Automation_Test_Report.xlsx / Passed_Test_Cases.xlsx).`);
  }
  lines.push('');

  lines.push(`### FAILED TESTS (${failed.length})`, '');
  if (failed.length === 0) {
    lines.push('None — 0 failures observed.');
  } else {
    for (const r of failed) {
      lines.push(`✗ ${r.testCaseId} - ${r.testName}`);
      lines.push(`Reason: ${r.failureReason || r.actualResult}`);
      lines.push('');
    }
  }
  lines.push('');

  lines.push(`### SKIPPED TESTS (${skipped.length})`, '');
  if (skipped.length === 0) {
    lines.push('None.');
  } else {
    for (const r of skipped) {
      lines.push(`- ${r.testCaseId}`);
      lines.push(`Reason: ${r.failureReason || r.actualResult}`);
    }
  }

  return lines.join('\n');
}

export function generateJsonAndMarkdownReports(
  report: FullExecutionReport,
  livePagesUrl?: string
): { jsonPath: string; summaryPath: string } {
  fs.mkdirSync(APPIUM_CONFIG.paths.jsonDir, { recursive: true });
  fs.mkdirSync(APPIUM_CONFIG.paths.summaryDir, { recursive: true });

  const jsonPath = path.join(APPIUM_CONFIG.paths.jsonDir, 'execution-results.json');
  const summaryPath = path.join(APPIUM_CONFIG.paths.summaryDir, 'summary.md');

  fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2), 'utf8');
  const md = buildMarkdownSummary(report, livePagesUrl);
  fs.writeFileSync(summaryPath, md, 'utf8');

  return { jsonPath, summaryPath };
}
