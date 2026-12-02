import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { WebDriver } from 'selenium-webdriver';
import { SELENIUM_CONFIG } from '../config/selenium.config';
import { buildAllWebTestCases, WebTestCaseDefinition } from '../data/webTestCatalog';
import { SeleniumDriverFactory } from '../drivers/seleniumDriverFactory';
import {
  compileWebReport,
  generateSeleniumExcelSuite,
  generateSeleniumHtmlJsonSummaryAndHistory,
  WebTestResultRecord,
} from '../reports/seleniumReporter';
import { runWebTestExecutor, WebExecutionContext } from '../tests/web/webExecutors';
import { Logger } from '../utils/logger';
import { executeWithRetry } from '../utils/retryHandler';
import { WebScreenshotUtil } from '../utils/webScreenshotUtil';
import { waitAndVerifyLiveDeployment } from '../utils/deploymentValidator';

export async function runWebShard(
  cases: WebTestCaseDefinition[],
  workerId = 'web-worker-1',
  outShardPath?: string
): Promise<WebTestResultRecord[]> {
  const logger = new Logger(`${workerId}.log`);
  const records: WebTestResultRecord[] = [];
  let driver: WebDriver | undefined;

  try {
    driver = await SeleniumDriverFactory.createDriver(logger);
    const ctx = new WebExecutionContext(driver);
    await ctx.home.openBaseUrl();
    await WebScreenshotUtil.captureMilestone(driver, `${workerId}_live_home`);

    for (const tc of cases) {
      logger.info(`[START] ${tc.testCaseId} | ${tc.module} | ${tc.testName}`);
      const t0 = Date.now();
      const outcome = await executeWithRetry(
        tc.testCaseId,
        async () => runWebTestExecutor(tc, ctx),
        logger,
        SELENIUM_CONFIG.maxRetries
      );
      const elapsed = Date.now() - t0;

      if (outcome.success) {
        records.push({
          testCaseId: tc.testCaseId,
          module: tc.module,
          testName: tc.testName,
          priority: tc.priority,
          preconditions: tc.preconditions,
          testSteps: tc.testSteps.join(' -> '),
          expectedResult: tc.expectedResult,
          actualResult: outcome.value || 'Passed',
          status: 'PASSED',
          executionTimeMs: elapsed,
          retries: outcome.attemptsUsed,
          workerId,
          timestamp: new Date().toISOString(),
        });
        logger.info(`[PASS] ${tc.testCaseId} (${elapsed}ms)`);
      } else {
        const evidence = driver
          ? await WebScreenshotUtil.captureFailureEvidence(driver, tc.testCaseId)
          : {};
        const err = outcome.error || new Error('Unknown Selenium failure');
        records.push({
          testCaseId: tc.testCaseId,
          module: tc.module,
          testName: tc.testName,
          priority: tc.priority,
          preconditions: tc.preconditions,
          testSteps: tc.testSteps.join(' -> '),
          expectedResult: tc.expectedResult,
          actualResult: `Failed: ${err.message}`,
          status: 'FAILED',
          executionTimeMs: elapsed,
          retries: outcome.attemptsUsed,
          workerId,
          screenshotPath: evidence.screenshotPath,
          browserLogPath: evidence.browserLogPath,
          stackTrace: err.stack || err.message,
          failureReason: err.message,
          timestamp: new Date().toISOString(),
        });
        logger.error(`[FAIL] ${tc.testCaseId} (${elapsed}ms) - ${err.message}`);
      }
    }
  } finally {
    await SeleniumDriverFactory.quitDriver(driver, logger);
  }

  if (outShardPath) {
    fs.mkdirSync(path.dirname(outShardPath), { recursive: true });
    fs.writeFileSync(outShardPath, JSON.stringify(records, null, 2), 'utf8');
  }
  return records;
}

function resolveGitMeta(): { gitCommit: string; gitBranch: string } {
  let gitCommit = (process.env.GITHUB_SHA || 'local').slice(0, 10);
  let gitBranch = process.env.GITHUB_REF_NAME || 'main';
  try {
    if (gitCommit === 'local') {
      gitCommit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();
      gitBranch = execFileSync('git', ['branch', '--show-current'], { encoding: 'utf8' }).trim();
    }
  } catch {
    // Ignore
  }
  return { gitCommit, gitBranch };
}

async function main(): Promise<void> {
  const logger = new Logger('selenium-main.log');
  const tStart = Date.now();

  // Strictly enforce live GitHub Pages URL (forbids localhost)
  const deploymentUrl = SELENIUM_CONFIG.baseUrl;
  await waitAndVerifyLiveDeployment();

  const cases = buildAllWebTestCases();
  const records = await runWebShard(cases, 'web-worker-1');
  const { gitCommit, gitBranch } = resolveGitMeta();

  const report = compileWebReport(
    {
      deploymentUrl,
      buildNumber: process.env.GITHUB_RUN_NUMBER || 'local-1',
      gitCommit,
      gitBranch,
      buildStatus: (process.env.CI_BUILD_STATUS as 'PASS' | 'FAIL') || 'PASS',
      deploymentStatus: 'PASS',
    },
    records,
    Date.now() - tStart
  );

  await generateSeleniumExcelSuite(report);
  generateSeleniumHtmlJsonSummaryAndHistory(report);

  logger.info('Live Selenium Suite Finished', {
    totalTests: report.totalTests,
    passed: report.passed,
    failed: report.failed,
    passPercentage: report.passPercentage,
    qualityGatePassed: report.qualityGatePassed,
  });

  if (!report.qualityGatePassed) {
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('[FATAL] Live Selenium runner aborted:', err.message || err);
    process.exit(1);
  });
}
