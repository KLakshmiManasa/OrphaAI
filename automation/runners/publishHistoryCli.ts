import fs from 'fs';
import path from 'path';
import { APPIUM_CONFIG } from '../config/appium.config';
import { FullExecutionReport } from '../config/types';
import { generateJsonAndMarkdownReports } from '../reports/jsonAndMarkdownGenerator';
import { stageGitHubPagesReportBundle } from '../reports/historyManager';

async function main(): Promise<void> {
  const inputJson = path.join(APPIUM_CONFIG.paths.jsonDir, 'execution-results.json');
  if (!fs.existsSync(inputJson)) {
    console.error(`[!] Missing ${inputJson}. Run Android E2E tests before staging Pages history.`);
    process.exit(1);
  }

  const report = JSON.parse(fs.readFileSync(inputJson, 'utf8')) as FullExecutionReport;
  const [repoOwner = 'KLakshmiManasa', repoName = 'OrphaAI'] =
    (report.environment.repository || 'KLakshmiManasa/OrphaAI').split('/');
  const liveUrl = `https://${repoOwner}.github.io/${repoName}/reports/latest/execution-report.html`;

  generateJsonAndMarkdownReports(report, liveUrl);
  const staged = stageGitHubPagesReportBundle(report, APPIUM_CONFIG.paths.pagesOutDir);

  console.log(`Staged GitHub Pages report bundle in: ${APPIUM_CONFIG.paths.pagesOutDir}`);
  console.log(`Build Archive Folder : ${staged.buildFolderName}`);
  console.log(`Historical Builds    : ${staged.history.length}`);
  console.log(`Live Target URL      : ${liveUrl}`);
}

main().catch((err) => {
  console.error('[FATAL] Publish History CLI error:', err);
  process.exit(1);
});
