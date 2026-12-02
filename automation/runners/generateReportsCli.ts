import fs from 'fs';
import path from 'path';
import { APPIUM_CONFIG } from '../config/appium.config';
import { FullExecutionReport } from '../config/types';
import { generateAllExcelReports } from '../reports/excelReportGenerator';
import { generateJsonAndMarkdownReports } from '../reports/jsonAndMarkdownGenerator';
import { stageGitHubPagesReportBundle } from '../reports/historyManager';

async function main(): Promise<void> {
  const inputJson = path.join(APPIUM_CONFIG.paths.jsonDir, 'execution-results.json');
  if (!fs.existsSync(inputJson)) {
    console.error(`[!] Cannot generate reports: missing ${inputJson}. Execute Appium tests first.`);
    process.exit(1);
  }

  const report = JSON.parse(fs.readFileSync(inputJson, 'utf8')) as FullExecutionReport;
  const [repoOwner = 'KLakshmiManasa', repoName = 'OrphaAI'] =
    (report.environment.repository || 'KLakshmiManasa/OrphaAI').split('/');
  const liveUrl = `https://${repoOwner}.github.io/${repoName}/reports/latest/execution-report.html`;

  const excel = await generateAllExcelReports(report);
  generateJsonAndMarkdownReports(report, liveUrl);
  const pages = stageGitHubPagesReportBundle(report);

  console.log('Generated all reports successfully:');
  console.log('  Master Excel :', excel.automationReportPath);
  console.log('  Passed Excel :', excel.passedReportPath);
  console.log('  Failed Excel :', excel.failedReportPath);
  console.log('  Summary Excel:', excel.summaryReportPath);
  console.log('  HTML Latest  :', pages.latestHtmlPath);
  console.log('  Build Archive:', pages.historyBuildDir);
}

main().catch((err) => {
  console.error('[FATAL] Report CLI error:', err);
  process.exit(1);
});
