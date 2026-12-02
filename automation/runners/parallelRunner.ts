import fs from 'fs';
import path from 'path';
import { fork } from 'child_process';
import { APPIUM_CONFIG } from '../config/appium.config';
import { TestCaseDefinition, TestExecutionRecord } from '../config/types';
import { buildAllTestCases } from '../data/testCatalog';
import {
  checkAppiumHealth,
  collectDeviceMetadata,
  getConnectedAndroidDevices,
  saveDeviceLogcatSlice,
} from '../drivers/driverFactory';
import { generateAllExcelReports } from '../reports/excelReportGenerator';
import { buildFullExecutionReport } from '../reports/metricsCalculator';
import { generateJsonAndMarkdownReports } from '../reports/jsonAndMarkdownGenerator';
import { stageGitHubPagesReportBundle } from '../reports/historyManager';
import { Logger } from '../utils/logger';

function runWorkerChild(
  workerNum: number,
  udid: string,
  systemPort: number,
  cases: TestCaseDefinition[],
  shardJsonPath: string
): Promise<TestExecutionRecord[]> {
  return new Promise((resolve, reject) => {
    const workerScript = path.join(__dirname, 'workerProcess.js');
    const tempInput = shardJsonPath.replace(/\.json$/, '.input.json');
    fs.mkdirSync(path.dirname(tempInput), { recursive: true });
    fs.writeFileSync(tempInput, JSON.stringify(cases), 'utf8');

    const child = fork(workerScript, [tempInput, shardJsonPath], {
      env: {
        ...process.env,
        ANDROID_UDID: udid,
        ANDROID_SYSTEM_PORT: String(systemPort),
        WORKER_ID: `worker-${workerNum}`,
        WORKER_INDEX: String(workerNum - 1),
      },
      stdio: 'inherit',
    });

    child.on('exit', (code) => {
      if (fs.existsSync(shardJsonPath)) {
        const records = JSON.parse(fs.readFileSync(shardJsonPath, 'utf8')) as TestExecutionRecord[];
        resolve(records);
      } else {
        reject(new Error(`Worker ${workerNum} exited with code ${code} without shard output.`));
      }
    });
    child.on('error', reject);
  });
}

async function runParallel(): Promise<void> {
  const logger = new Logger('parallel-runner.log');
  const suiteStart = Date.now();
  const explicitUdids = (process.env.ANDROID_UDIDS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const devices = explicitUdids.length > 0 ? explicitUdids : getConnectedAndroidDevices();

  if (devices.length === 0) {
    logger.error('BLOCKED: No connected Android devices/emulators found via ADB.');
    process.exit(2);
  }

  const appiumOk = await checkAppiumHealth();
  if (!appiumOk) {
    logger.error('BLOCKED: Appium server unreachable.');
    process.exit(2);
  }

  const allCases = buildAllTestCases();
  const workerCount = Math.min(devices.length, Math.max(1, APPIUM_CONFIG.workerCount));
  logger.info(`Distributing ${allCases.length} tests across ${workerCount} Android worker(s)`, {
    devices: devices.slice(0, workerCount),
  });

  const buckets: TestCaseDefinition[][] = Array.from({ length: workerCount }, () => []);
  allCases.forEach((tc, idx) => {
    buckets[idx % workerCount].push(tc);
  });

  const shardOutputs = await Promise.all(
    buckets.map((bucket, idx) =>
      runWorkerChild(
        idx + 1,
        devices[idx],
        8200 + idx,
        bucket,
        path.join(APPIUM_CONFIG.paths.jsonDir, `shard-${idx + 1}.json`)
      )
    )
  );

  const combinedResults = shardOutputs.flat();
  const envInfo = collectDeviceMetadata(devices[0]);
  const deviceFullLogPath = saveDeviceLogcatSlice(devices[0], 'device-full-logcat.txt');
  const fullReport = buildFullExecutionReport(envInfo, combinedResults, Date.now() - suiteStart, {
    deviceFullLogPath,
    appiumServerLogPath: path.join(APPIUM_CONFIG.paths.logsDir, 'appium-server.log'),
  });

  const [repoOwner = 'KLakshmiManasa', repoName = 'OrphaAI'] =
    envInfo.repository.split('/');
  const liveUrl = `https://${repoOwner}.github.io/${repoName}/reports/latest/execution-report.html`;

  await generateAllExcelReports(fullReport);
  generateJsonAndMarkdownReports(fullReport, liveUrl);
  stageGitHubPagesReportBundle(fullReport);

  logger.info('Parallel Execution Complete', {
    workers: workerCount,
    passed: fullReport.metrics.passed,
    failed: fullReport.metrics.failed,
    passPercentage: fullReport.metrics.passPercentage,
  });

  if (!fullReport.metrics.qualityGatePassed) {
    process.exitCode = 1;
  }
}

runParallel().catch((err) => {
  console.error('[FATAL] Parallel runner failed:', err);
  process.exit(1);
});
