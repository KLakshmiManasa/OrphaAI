import fs from 'fs';
import path from 'path';
import { APPIUM_CONFIG } from '../config/appium.config';
import { DeviceEnvironmentInfo, TestExecutionRecord } from '../config/types';
import { buildAllTestCases } from '../data/testCatalog';
import { generateAllExcelReports } from '../reports/excelReportGenerator';
import { stageGitHubPagesReportBundle } from '../reports/historyManager';
import { generateJsonAndMarkdownReports } from '../reports/jsonAndMarkdownGenerator';
import { buildFullExecutionReport } from '../reports/metricsCalculator';
import { Logger } from '../utils/logger';

interface ShardMetadata {
  shardIndex: number;
  shardTotal: number;
  startIdx: number;
  endIdx: number;
  totalWallMs: number;
  environment?: DeviceEnvironmentInfo;
  deviceFullLogPath?: string;
  appiumServerLogPath?: string;
}

function buildFallbackEnvironment(): DeviceEnvironmentInfo {
  return {
    deviceName: 'Android Emulator (CI Matrix)',
    udid: 'emulator-5554',
    androidVersion: process.env.ANDROID_API_LEVEL || '12',
    apiLevel: process.env.ANDROID_API_LEVEL || '31',
    appPackage: APPIUM_CONFIG.appPackage,
    appActivity: APPIUM_CONFIG.appActivity,
    apkVersion: process.env.APK_VERSION || '1.0.0',
    apkVersionCode: '1',
    appiumUrl: `http://${APPIUM_CONFIG.appiumHost}:${APPIUM_CONFIG.appiumPort}`,
    apiBaseUrl: APPIUM_CONFIG.apiBaseUrl,
    ollamaUrl: APPIUM_CONFIG.ollamaBaseUrl,
    buildNumber: process.env.GITHUB_RUN_NUMBER || 'local-1',
    gitCommit: (process.env.GITHUB_SHA || 'local-dev').slice(0, 10),
    gitBranch: process.env.GITHUB_REF_NAME || 'main',
    repository: process.env.GITHUB_REPOSITORY || 'KLakshmiManasa/OrphaAI',
    executionDate: new Date().toISOString(),
    hostPlatform: `${process.platform} (${process.arch})`,
    nodeVersion: process.version,
  };
}

async function main(): Promise<void> {
  const logger = new Logger('merge-shards.log');
  const expectedShards = Number(process.env.SHARD_TOTAL || 5);
  const expectedCases = buildAllTestCases();
  const jsonDir = APPIUM_CONFIG.paths.jsonDir;
  const infraErrors: string[] = [];

  const mergedRecords: TestExecutionRecord[] = [];
  let selectedEnv: DeviceEnvironmentInfo | undefined;
  let maxWallMs = 0;
  let sampleLogcatPath: string | undefined;
  let sampleAppiumLogPath: string | undefined;

  for (let i = 0; i < expectedShards; i += 1) {
    const shardJsonPath = path.join(jsonDir, `shard-${i}.json`);
    const metaJsonPath = path.join(jsonDir, `shard-${i}-meta.json`);

    if (!fs.existsSync(shardJsonPath)) {
      infraErrors.push(`Missing shard output file shard-${i}.json (shard ${i + 1}/${expectedShards} aborted or crashed).`);
      continue;
    }

    try {
      const shardRecords = JSON.parse(fs.readFileSync(shardJsonPath, 'utf8')) as TestExecutionRecord[];
      if (!Array.isArray(shardRecords)) {
        infraErrors.push(`Malformed non-array JSON in shard-${i}.json.`);
      } else {
        mergedRecords.push(...shardRecords);
      }
    } catch (err) {
      infraErrors.push(`Failed parsing shard-${i}.json: ${err instanceof Error ? err.message : String(err)}`);
    }

    if (fs.existsSync(metaJsonPath)) {
      try {
        const meta = JSON.parse(fs.readFileSync(metaJsonPath, 'utf8')) as ShardMetadata;
        if (!selectedEnv && meta.environment) {
          selectedEnv = meta.environment;
        }
        if (typeof meta.totalWallMs === 'number' && meta.totalWallMs > maxWallMs) {
          maxWallMs = meta.totalWallMs;
        }
        if (!sampleLogcatPath) {
          const candidateLogcat = path.join(APPIUM_CONFIG.paths.logsDir, `device-full-logcat-shard-${i}.txt`);
          if (fs.existsSync(candidateLogcat)) sampleLogcatPath = candidateLogcat;
        }
        if (!sampleAppiumLogPath) {
          const candidateAppium = path.join(APPIUM_CONFIG.paths.logsDir, `appium-server-shard-${i}.log`);
          if (fs.existsSync(candidateAppium)) sampleAppiumLogPath = candidateAppium;
        }
      } catch {
        // Non-fatal metadata parse warning
      }
    }
  }

  if (mergedRecords.length !== expectedCases.length) {
    infraErrors.push(
      `Expected ${expectedCases.length} test execution records across ${expectedShards} shards, but merged ${mergedRecords.length}.`
    );
  }

  if (!selectedEnv) {
    selectedEnv = buildFallbackEnvironment();
    infraErrors.push('No shard metadata JSON found; using CI fallback environment metadata.');
  }

  const totalWallMs =
    maxWallMs > 0
      ? maxWallMs
      : mergedRecords.reduce((acc, r) => acc + (r.executionTimeMs || 0), 0);

  const fullReport = buildFullExecutionReport(selectedEnv, mergedRecords, totalWallMs, {
    infraErrors,
    deviceFullLogPath: sampleLogcatPath,
    appiumServerLogPath: sampleAppiumLogPath,
  });

  const [repoOwner = 'KLakshmiManasa', repoName = 'OrphaAI'] =
    selectedEnv.repository.split('/');
  const liveUrl = `https://${repoOwner}.github.io/${repoName}/reports/latest/execution-report.html`;

  const excelPaths = await generateAllExcelReports(fullReport);
  generateJsonAndMarkdownReports(fullReport, liveUrl);
  const pagesInfo = stageGitHubPagesReportBundle(fullReport, APPIUM_CONFIG.paths.pagesOutDir);

  logger.info('Merged Shards Execution & Unified Reporting Completed', {
    shardsMerged: expectedShards,
    totalTests: fullReport.metrics.totalTests,
    executed: fullReport.metrics.executed,
    passed: fullReport.metrics.passed,
    failed: fullReport.metrics.failed,
    passPercentage: fullReport.metrics.passPercentage,
    criticalFailureRatePct: fullReport.metrics.criticalFailureRatePct,
    qualityGatePassed: fullReport.metrics.qualityGatePassed,
    excelReport: excelPaths.automationReportPath,
    htmlReport: pagesInfo.latestHtmlPath,
  });

  console.log(
    `::notice title=Android E2E Summary::Executed=${fullReport.metrics.executed}/${fullReport.metrics.totalTests}, Passed=${fullReport.metrics.passed}, Failed=${fullReport.metrics.failed}, PassRate=${fullReport.metrics.passPercentage}%, CriticalFail=${fullReport.metrics.criticalFailureRatePct}%`
  );

  if (!fullReport.metrics.qualityGatePassed) {
    const sanitize = (s: string) => String(s || '').replace(/[\r\n]+/g, ' ').slice(0, 240);
    console.log(
      `::error title=Quality Gate Failed::${sanitize(fullReport.metrics.gateFailureReasons.join(' | '))}`
    );
    const failedCases = mergedRecords.filter((r) => r.status === 'FAILED' || r.status === 'BLOCKED');
    for (const f of failedCases.slice(0, 8)) {
      console.log(
        `::error title=${sanitize(f.testCaseId)} (${sanitize(f.module)})::${sanitize(f.failureReason || f.actualResult || f.testName)}`
      );
    }
    logger.error('Unified Quality Gate Failed', {
      reasons: fullReport.metrics.gateFailureReasons,
    });
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('[FATAL] Merge shards CLI crashed:', err);
    process.exit(1);
  });
}
