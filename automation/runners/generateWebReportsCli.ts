import fs from 'fs';
import path from 'path';
import { SELENIUM_CONFIG } from '../config/selenium.config';
import {
  generateSeleniumExcelSuite,
  generateSeleniumHtmlJsonSummaryAndHistory,
  WebExecutionReport,
} from '../reports/seleniumReporter';

async function main(): Promise<void> {
  const jsonPath = path.join(SELENIUM_CONFIG.paths.jsonDir, 'execution-results.json');
  if (!fs.existsSync(jsonPath)) {
    console.error(`[!] Missing ${jsonPath}. Run web:test against live BASE_URL first.`);
    process.exit(1);
  }
  const report = JSON.parse(fs.readFileSync(jsonPath, 'utf8')) as WebExecutionReport;
  const excel = await generateSeleniumExcelSuite(report);
  const out = generateSeleniumHtmlJsonSummaryAndHistory(report);
  console.log('Generated Selenium reports:');
  console.log('  Excel:', excel.automationReportPath, excel.summaryReportPath);
  console.log('  HTML :', out.executionReportPath, out.dashboardPath);
}

main().catch((err) => {
  console.error('[FATAL] Report regeneration failed:', err);
  process.exit(1);
});
