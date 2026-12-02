import fs from 'fs';
import path from 'path';
import { fork } from 'child_process';
import { SELENIUM_CONFIG } from '../config/selenium.config';
import { buildAllWebTestCases, WebTestCaseDefinition } from '../data/webTestCatalog';
import {
  compileWebReport,
  generateSeleniumExcelSuite,
  generateSeleniumHtmlJsonSummaryAndHistory,
  WebTestResultRecord,
} from '../reports/seleniumReporter';
import { waitAndVerifyLiveDeployment } from '../utils/deploymentValidator';
import { Logger } from '../utils/logger';

function spawnSeleniumWorker(
  workerId: string,
  cases: WebTestCaseDefinition[],
  outputJson: string
): Promise<WebTestResultRecord[]> {
  return new Promise((resolve, reject) => {
    const inputJson = outputJson.replace(/\.json$/, '.input.json');
    fs.mkdirSync(path.dirname(inputJson), { recursive: true });
    fs.writeFileSync(inputJson, JSON.stringify(cases), 'utf8');

    const child = fork(path.join(__dirname, 'seleniumWorker.js'), [workerId, inputJson, outputJson], {
      env: process.env,
      stdio: 'inherit',
    });

    child.on('exit', (code) => {
      if (fs.existsSync(outputJson)) {
        resolve(JSON.parse(fs.readFileSync(outputJson, 'utf8')) as WebTestResultRecord[]);
      } else {
        reject(new Error(`${workerId} exited (${code}) without shard results.`));
      }
    });
    child.on('error', reject);
  });
}

async function runParallelSelenium(): Promise<void> {
  const logger = new Logger('selenium-parallel.log');
  const t0 = Date.now();
  const deploymentUrl = SELENIUM_CONFIG.baseUrl;
  await waitAndVerifyLiveDeployment();

  const cases = buildAllWebTestCases();
  const workers = Math.max(1, Math.min(8, SELENIUM_CONFIG.workerCount));
  const buckets: WebTestCaseDefinition[][] = Array.from({ length: workers }, () => []);
  cases.forEach((tc, idx) => buckets[idx % workers].push(tc));

  logger.info(`Executing ${cases.length} live Selenium tests across ${workers} parallel Chrome workers`);

  const shardResults = await Promise.all(
    buckets.map((bucket, idx) =>
      spawnSeleniumWorker(
        `web-worker-${idx + 1}`,
        bucket,
        path.join(SELENIUM_CONFIG.paths.jsonDir, `web-shard-${idx + 1}.json`)
      )
    )
  );

  const report = compileWebReport(
    {
      deploymentUrl,
      buildNumber: process.env.GITHUB_RUN_NUMBER || 'local-1',
      gitCommit: (process.env.GITHUB_SHA || 'local').slice(0, 10),
      gitBranch: process.env.GITHUB_REF_NAME || 'main',
      buildStatus: (process.env.CI_BUILD_STATUS as 'PASS' | 'FAIL') || 'PASS',
      deploymentStatus: 'PASS',
    },
    shardResults.flat(),
    Date.now() - t0
  );

  await generateSeleniumExcelSuite(report);
  generateSeleniumHtmlJsonSummaryAndHistory(report);

  logger.info('Parallel Live Selenium Complete', {
    workers,
    passed: report.passed,
    failed: report.failed,
    passPercentage: report.passPercentage,
    qualityGatePassed: report.qualityGatePassed,
  });

  if (!report.qualityGatePassed) {
    process.exitCode = 1;
  }
}

runParallelSelenium().catch((err) => {
  console.error('[FATAL] Parallel Selenium failed:', err.message || err);
  process.exit(1);
});
