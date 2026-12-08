import fs from 'fs';
import path from 'path';
import { APPIUM_CONFIG } from '../config/appium.config';
import { TestCaseDefinition, TestExecutionRecord } from '../config/types';
import { buildAllTestCases } from '../data/testCatalog';
import {
  AppDriver,
  checkAppiumHealth,
  clearDeviceLogcat,
  collectDeviceMetadata,
  DriverFactory,
  getConnectedAndroidDevices,
  saveDeviceLogcatSlice,
} from '../drivers/driverFactory';
import { TestExecutionListener } from '../listeners/testListener';
import { generateAllExcelReports } from '../reports/excelReportGenerator';
import { buildFullExecutionReport } from '../reports/metricsCalculator';
import { generateJsonAndMarkdownReports } from '../reports/jsonAndMarkdownGenerator';
import { stageGitHubPagesReportBundle } from '../reports/historyManager';
import { ExecutionContext, runTestCaseExecutor } from '../tests/executors';
import { Logger } from '../utils/logger';
import { executeWithRetry } from '../utils/retryHandler';
import { ScreenshotUtil } from '../utils/screenshotUtil';

export interface ShardOptions {
  udid?: string;
  systemPort?: number;
  workerId?: string;
  shardIndex?: number;
  shardTotal?: number;
  skipReportGeneration?: boolean;
  outputShardJsonPath?: string;
}

export async function runTestShard(
  cases: TestCaseDefinition[],
  opts: ShardOptions = {}
): Promise<TestExecutionRecord[]> {
  const workerId = opts.workerId || 'worker-1';
  const logger = new Logger(`${workerId}.log`);
  const connected = getConnectedAndroidDevices();
  const udid = opts.udid || process.env.ANDROID_UDID || connected[0];

  if (!udid) {
    throw new Error(
      'INFRASTRUCTURE_ERROR: No Android device or emulator connected via ADB (`adb devices`).'
    );
  }

  const appiumHealthy = await checkAppiumHealth();
  if (!appiumHealthy) {
    throw new Error(
      `INFRASTRUCTURE_ERROR: Appium server unreachable at http://${APPIUM_CONFIG.appiumHost}:${APPIUM_CONFIG.appiumPort}/status`
    );
  }

  clearDeviceLogcat(udid);
  const listener = new TestExecutionListener(logger, workerId, udid);
  let driver: AppDriver | undefined;

  try {
    driver = await DriverFactory.createDriver(udid, logger, {
      systemPort: opts.systemPort ?? 8200,
      installApk:
        process.env.SKIP_APPIUM_APK_INSTALL === 'true'
          ? false
          : (opts.shardIndex ?? 0) === 0,
      noReset: true,
    });

    const ctx = new ExecutionContext(driver);
    await ctx.home.waitForReady();
    await ScreenshotUtil.captureMilestone(driver, `${workerId}_home_ready`);

    let lastModule = '';
    for (const tc of cases) {
      if (tc.skipReason) {
        listener.onTestSkipped(tc, tc.skipReason);
        continue;
      }

      listener.onTestStart(tc);
      const t0 = Date.now();
      const outcome = await executeWithRetry(
        tc.testCaseId,
        async () => runTestCaseExecutor(tc, ctx),
        logger,
        APPIUM_CONFIG.maxRetries
      );
      const elapsed = Date.now() - t0;

      if (outcome.success) {
        let milestonePath: string | undefined;
        if (tc.module !== lastModule) {
          milestonePath = await ScreenshotUtil.captureMilestone(
            driver,
            `${workerId}_${tc.module.replace(/\s+/g, '_').toLowerCase()}`
          );
          lastModule = tc.module;
        }
        listener.onTestPass(
          tc,
          outcome.value || 'Passed',
          elapsed,
          outcome.attemptsUsed,
          milestonePath
        );
      } else {
        await listener.onTestFail(
          driver,
          tc,
          outcome.error || new Error('Execution error'),
          elapsed,
          outcome.attemptsUsed
        );
      }
    }
  } finally {
    await DriverFactory.closeDriver(driver, logger);
  }

  const records = listener.getRecords();
  if (opts.outputShardJsonPath) {
    fs.mkdirSync(path.dirname(opts.outputShardJsonPath), { recursive: true });
    fs.writeFileSync(opts.outputShardJsonPath, JSON.stringify(records, null, 2), 'utf8');
  }
  return records;
}

export async function main(): Promise<void> {
  const shardIdx = Number(process.env.SHARD_INDEX || 0);
  const shardTotal = Number(process.env.SHARD_TOTAL || 1);
  const logger = new Logger(
    shardTotal > 1 ? `runner-shard-${shardIdx}.log` : 'runner-main.log'
  );
  const suiteStart = Date.now();
  const connected = getConnectedAndroidDevices();
  const udid = process.env.ANDROID_UDID || connected[0];

  if (!udid) {
    logger.error(
      'BLOCKED: No Android emulator/device connected via adb devices. Skipping fake pass generation.'
    );
    process.exit(2);
  }

  const appiumOk = await checkAppiumHealth();
  if (!appiumOk) {
    logger.error(
      `BLOCKED: Appium server is not running on http://${APPIUM_CONFIG.appiumHost}:${APPIUM_CONFIG.appiumPort}`
    );
    process.exit(2);
  }

  const allCases = buildAllTestCases();
  const envInfo = collectDeviceMetadata(udid);
  const shardSize = Math.ceil(allCases.length / shardTotal);
  const startIdx = shardIdx * shardSize;
  const endIdx = Math.min(allCases.length, startIdx + shardSize);
  const activeCases = shardTotal > 1 ? allCases.slice(startIdx, endIdx) : allCases;
  const skipFinalReports = process.env.SKIP_FINAL_REPORTS === 'true' || shardTotal > 1;
  const shardJsonPath =
    shardTotal > 1
      ? path.join(APPIUM_CONFIG.paths.jsonDir, `shard-${shardIdx}.json`)
      : undefined;

  logger.info(
    `Executing shard ${shardIdx + 1}/${shardTotal} (${activeCases.length} of ${allCases.length} Appium E2E cases: [${startIdx}..${endIdx})) on ${envInfo.deviceName} (${udid}) Android ${envInfo.androidVersion}`
  );

  const records = await runTestShard(activeCases, {
    udid,
    systemPort: Number(process.env.ANDROID_SYSTEM_PORT || 8200),
    workerId: `worker-${shardIdx + 1}`,
    shardIndex: shardIdx,
    shardTotal,
    skipReportGeneration: skipFinalReports,
    outputShardJsonPath: shardJsonPath,
  });

  const deviceFullLogPath = saveDeviceLogcatSlice(udid, `device-full-logcat-shard-${shardIdx}.txt`);
  const totalWallMs = Date.now() - suiteStart;

  if (skipFinalReports) {
    const metaPath = path.join(APPIUM_CONFIG.paths.jsonDir, `shard-${shardIdx}-meta.json`);
    fs.mkdirSync(path.dirname(metaPath), { recursive: true });
    fs.writeFileSync(
      metaPath,
      JSON.stringify(
        {
          shardIndex: shardIdx,
          shardTotal,
          startIdx,
          endIdx,
          totalWallMs,
          environment: envInfo,
          deviceFullLogPath,
          appiumServerLogPath: path.join(APPIUM_CONFIG.paths.logsDir, `appium-server-shard-${shardIdx}.log`),
        },
        null,
        2
      ),
      'utf8'
    );
    const passedCount = records.filter((r) => r.status === 'PASSED').length;
    const failedCount = records.filter((r) => r.status === 'FAILED').length;
    logger.info('Shard execution finished (deferring unified Excel/HTML & quality gate to merge job)', {
      shardIndex: shardIdx,
      shardTotal,
      executed: passedCount + failedCount,
      passed: passedCount,
      failed: failedCount,
      shardJsonPath,
      metaPath,
    });
    return;
  }

  const fullReport = buildFullExecutionReport(envInfo, records, totalWallMs, {
    deviceFullLogPath,
    appiumServerLogPath: path.join(APPIUM_CONFIG.paths.logsDir, 'appium-server.log'),
  });

  const [repoOwner = 'KLakshmiManasa', repoName = 'OrphaAI'] =
    envInfo.repository.split('/');
  const liveUrl = `https://${repoOwner}.github.io/${repoName}/reports/latest/execution-report.html`;

  const excelPaths = await generateAllExcelReports(fullReport);
  generateJsonAndMarkdownReports(fullReport, liveUrl);
  const pagesInfo = stageGitHubPagesReportBundle(fullReport);

  logger.info('Execution & Reporting Completed', {
    totalTests: fullReport.metrics.totalTests,
    executed: fullReport.metrics.executed,
    passed: fullReport.metrics.passed,
    failed: fullReport.metrics.failed,
    passPercentage: fullReport.metrics.passPercentage,
    qualityGatePassed: fullReport.metrics.qualityGatePassed,
    excelReport: excelPaths.automationReportPath,
    htmlReport: pagesInfo.latestHtmlPath,
  });

  if (!fullReport.metrics.qualityGatePassed) {
    logger.error('Quality Gate Failed', { reasons: fullReport.metrics.gateFailureReasons });
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('[FATAL] Runner crashed:', err);
    process.exit(1);
  });
}
