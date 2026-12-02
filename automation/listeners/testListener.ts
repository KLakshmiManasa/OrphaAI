import fs from 'fs';
import path from 'path';
import { APPIUM_CONFIG } from '../config/appium.config';
import { TestCaseDefinition, TestExecutionRecord } from '../config/types';
import { AppDriver, saveDeviceLogcatSlice } from '../drivers/driverFactory';
import { Logger } from '../utils/logger';
import { ScreenshotUtil } from '../utils/screenshotUtil';

export class TestExecutionListener {
  private readonly records: TestExecutionRecord[] = [];
  private readonly logger: Logger;
  private readonly workerId: string;
  private readonly udid: string;

  constructor(logger: Logger, workerId = 'worker-1', udid = 'unknown') {
    this.logger = logger;
    this.workerId = workerId;
    this.udid = udid;
  }

  onTestStart(tc: TestCaseDefinition): void {
    this.logger.info(`[START] ${tc.testCaseId} | ${tc.module} | ${tc.testName}`, {
      priority: tc.priority,
    });
  }

  onTestPass(
    tc: TestCaseDefinition,
    actualResult: string,
    durationMs: number,
    retries: number,
    screenshotPath?: string
  ): TestExecutionRecord {
    const rec: TestExecutionRecord = {
      testCaseId: tc.testCaseId,
      module: tc.module,
      testName: tc.testName,
      priority: tc.priority,
      preconditions: tc.preconditions,
      testSteps: tc.testSteps.join(' -> '),
      testData: JSON.stringify(tc.testData),
      expectedResult: tc.expectedResult,
      actualResult,
      status: 'PASSED',
      passFail: 'PASS',
      executionTimeMs: durationMs,
      retries,
      workerId: this.workerId,
      screenshotPath,
      timestamp: new Date().toISOString(),
    };
    this.records.push(rec);
    this.logger.info(`[PASS] ${tc.testCaseId} (${durationMs}ms, retries=${retries}) - ${tc.testName}`);
    return rec;
  }

  async onTestFail(
    driver: AppDriver | undefined,
    tc: TestCaseDefinition,
    error: Error,
    durationMs: number,
    retries: number
  ): Promise<TestExecutionRecord> {
    let shots: { appiumScreenshotPath?: string; deviceScreenshotPath?: string } = {};
    if (driver) {
      shots = await ScreenshotUtil.captureFailureEvidence(driver, tc.testCaseId, this.udid);
    }
    const logSlicePath =
      this.udid && this.udid !== 'unknown'
        ? saveDeviceLogcatSlice(this.udid, `logcat_${tc.testCaseId}.txt`)
        : undefined;

    const appiumLogCandidate = path.join(APPIUM_CONFIG.paths.logsDir, 'appium-server.log');
    const appiumLogPath = fs.existsSync(appiumLogCandidate) ? appiumLogCandidate : this.logger.getFilePath();

    const rec: TestExecutionRecord = {
      testCaseId: tc.testCaseId,
      module: tc.module,
      testName: tc.testName,
      priority: tc.priority,
      preconditions: tc.preconditions,
      testSteps: tc.testSteps.join(' -> '),
      testData: JSON.stringify(tc.testData),
      expectedResult: tc.expectedResult,
      actualResult: `Failed: ${error.message}`,
      status: 'FAILED',
      passFail: 'FAIL',
      executionTimeMs: durationMs,
      retries,
      workerId: this.workerId,
      screenshotPath: shots.appiumScreenshotPath,
      deviceScreenshotPath: shots.deviceScreenshotPath,
      stackTrace: error.stack || error.message,
      failureReason: error.message,
      deviceLogPath: logSlicePath,
      appiumLogPath,
      timestamp: new Date().toISOString(),
    };
    this.records.push(rec);
    this.logger.error(`[FAIL] ${tc.testCaseId} (${durationMs}ms) - ${error.message}`);
    return rec;
  }

  onTestSkipped(tc: TestCaseDefinition, reason: string): TestExecutionRecord {
    const rec: TestExecutionRecord = {
      testCaseId: tc.testCaseId,
      module: tc.module,
      testName: tc.testName,
      priority: tc.priority,
      preconditions: tc.preconditions,
      testSteps: tc.testSteps.join(' -> '),
      testData: JSON.stringify(tc.testData),
      expectedResult: tc.expectedResult,
      actualResult: reason,
      status: 'SKIPPED',
      passFail: 'SKIP',
      executionTimeMs: 0,
      retries: 0,
      workerId: this.workerId,
      failureReason: reason,
      timestamp: new Date().toISOString(),
    };
    this.records.push(rec);
    this.logger.warn(`[SKIP] ${tc.testCaseId} - ${reason}`);
    return rec;
  }

  onTestBlocked(tc: TestCaseDefinition, reason: string): TestExecutionRecord {
    const rec: TestExecutionRecord = {
      testCaseId: tc.testCaseId,
      module: tc.module,
      testName: tc.testName,
      priority: tc.priority,
      preconditions: tc.preconditions,
      testSteps: tc.testSteps.join(' -> '),
      testData: JSON.stringify(tc.testData),
      expectedResult: tc.expectedResult,
      actualResult: reason,
      status: 'BLOCKED',
      passFail: 'BLOCKED',
      executionTimeMs: 0,
      retries: 0,
      workerId: this.workerId,
      failureReason: reason,
      timestamp: new Date().toISOString(),
    };
    this.records.push(rec);
    this.logger.error(`[BLOCKED] ${tc.testCaseId} - ${reason}`);
    return rec;
  }

  getRecords(): TestExecutionRecord[] {
    return this.records;
  }
}
