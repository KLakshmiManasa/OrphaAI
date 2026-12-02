import fs from 'fs';
import path from 'path';
import { APPIUM_CONFIG } from '../config/appium.config';
import { FullExecutionReport, HistoricalBuildRecord } from '../config/types';
import { generateHtmlReports } from './htmlReportGenerator';

function copyDirectoryRecursive(src: string, dest: string): void {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirectoryRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

export function formatBuildFolderName(buildNumber: string): string {
  const num = Number(buildNumber);
  if (Number.isFinite(num) && num > 0) {
    return `build-${String(num).padStart(3, '0')}`;
  }
  return `build-${buildNumber.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
}

export function loadHistoricalBuilds(pagesRoot: string): HistoricalBuildRecord[] {
  const historyJsonPath = path.join(pagesRoot, 'reports', 'history', 'history.json');
  if (!fs.existsSync(historyJsonPath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(historyJsonPath, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function stageGitHubPagesReportBundle(
  report: FullExecutionReport,
  pagesRoot = APPIUM_CONFIG.paths.pagesOutDir
): {
  buildFolderName: string;
  history: HistoricalBuildRecord[];
  latestHtmlPath: string;
  historyBuildDir: string;
} {
  const reportsDir = path.join(pagesRoot, 'reports');
  const latestDir = path.join(reportsDir, 'latest');
  const historyRoot = path.join(reportsDir, 'history');
  const buildFolderName = formatBuildFolderName(report.environment.buildNumber);
  const historyBuildDir = path.join(historyRoot, buildFolderName);

  fs.mkdirSync(latestDir, { recursive: true });
  fs.mkdirSync(historyRoot, { recursive: true });

  const existingHistory = loadHistoricalBuilds(pagesRoot).filter(
    (h) => h.buildNumber !== report.environment.buildNumber
  );

  const currentRecord: HistoricalBuildRecord = {
    buildNumber: report.environment.buildNumber,
    executionDate: report.environment.executionDate,
    gitCommit: report.environment.gitCommit,
    gitBranch: report.environment.gitBranch,
    apkVersion: report.environment.apkVersion,
    deviceName: report.environment.deviceName,
    androidVersion: report.environment.androidVersion,
    totalTests: report.metrics.totalTests,
    executed: report.metrics.executed,
    passed: report.metrics.passed,
    failed: report.metrics.failed,
    skipped: report.metrics.skipped,
    blocked: report.metrics.blocked,
    passPercentage: report.metrics.passPercentage,
    totalDurationMs: report.metrics.totalDurationMs,
    qualityGatePassed: report.metrics.qualityGatePassed,
    reportRelativeUrl: `../history/${buildFolderName}/execution-report.html`,
  };

  const history = [...existingHistory, currentRecord].slice(-50);

  // Regenerate HTML pages with full historical trends included
  generateHtmlReports(report, history, APPIUM_CONFIG.paths.htmlDir);

  // Persist history index
  fs.writeFileSync(
    path.join(historyRoot, 'history.json'),
    JSON.stringify(history, null, 2),
    'utf8'
  );

  // Copy artifacts cleanly into reports/latest/ and reports/history/build-NNN/
  const syncTarget = (targetDir: string) => {
    fs.mkdirSync(targetDir, { recursive: true });
    for (const f of ['execution-report.html', 'dashboard.html', 'trends.html']) {
      const src = path.join(APPIUM_CONFIG.paths.htmlDir, f);
      if (fs.existsSync(src)) fs.copyFileSync(src, path.join(targetDir, f));
    }
    const mdSrc = path.join(APPIUM_CONFIG.paths.summaryDir, 'summary.md');
    if (fs.existsSync(mdSrc)) fs.copyFileSync(mdSrc, path.join(targetDir, 'summary.md'));

    const jsonSrc = path.join(APPIUM_CONFIG.paths.jsonDir, 'execution-results.json');
    if (fs.existsSync(jsonSrc)) fs.copyFileSync(jsonSrc, path.join(targetDir, 'execution-results.json'));

    copyDirectoryRecursive(APPIUM_CONFIG.paths.screenshotsDir, path.join(targetDir, 'screenshots'));
    copyDirectoryRecursive(APPIUM_CONFIG.paths.logsDir, path.join(targetDir, 'logs'));
  };

  syncTarget(latestDir);
  syncTarget(historyBuildDir);

  // Write root index.html redirecting to reports/latest/execution-report.html
  const rootIndex = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="refresh" content="0; url=reports/latest/execution-report.html" />
  <title>OrphaAI Android E2E Automation Reports</title>
</head>
<body style="font-family:sans-serif;background:#06182B;color:#F1F5F9;padding:32px;">
  <h1>OrphaAI Android E2E QA Portal</h1>
  <p>Redirecting to <a href="reports/latest/execution-report.html" style="color:#10B981;">Latest Execution Report</a>...</p>
  <ul>
    <li><a href="reports/latest/execution-report.html" style="color:#38BDF8;">Latest Execution Report</a></li>
    <li><a href="reports/latest/dashboard.html" style="color:#38BDF8;">Executive Dashboard</a></li>
    <li><a href="reports/latest/trends.html" style="color:#38BDF8;">Historical Trends</a></li>
  </ul>
</body>
</html>`;
  fs.writeFileSync(path.join(pagesRoot, 'index.html'), rootIndex, 'utf8');

  return {
    buildFolderName,
    history,
    latestHtmlPath: path.join(latestDir, 'execution-report.html'),
    historyBuildDir,
  };
}
