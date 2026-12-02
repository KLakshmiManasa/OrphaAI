import { APPIUM_CONFIG } from '../config/appium.config';
import {
  DeviceEnvironmentInfo,
  ExecutionSummaryMetrics,
  FullExecutionReport,
  ModuleName,
  TestExecutionRecord,
} from '../config/types';

export function buildFullExecutionReport(
  environment: DeviceEnvironmentInfo,
  results: TestExecutionRecord[],
  totalWallMs: number,
  extra: {
    infraErrors?: string[];
    appiumServerLogPath?: string;
    deviceFullLogPath?: string;
  } = {}
): FullExecutionReport {
  const totalTests = results.length;
  const passed = results.filter((r) => r.status === 'PASSED').length;
  const failed = results.filter((r) => r.status === 'FAILED').length;
  const skipped = results.filter((r) => r.status === 'SKIPPED').length;
  const blocked = results.filter((r) => r.status === 'BLOCKED').length;
  const executed = passed + failed;

  const criticalRecords = results.filter((r) => r.priority === 'Critical');
  const criticalTotal = criticalRecords.length;
  const criticalFailed = criticalRecords.filter(
    (r) => r.status === 'FAILED' || r.status === 'BLOCKED'
  ).length;
  const criticalFailureRatePct =
    criticalTotal > 0 ? Number(((criticalFailed / criticalTotal) * 100).toFixed(2)) : 0;

  const denominator = executed > 0 ? executed : totalTests;
  const passPercentage = denominator > 0 ? Number(((passed / denominator) * 100).toFixed(2)) : 0;
  const failPercentage = denominator > 0 ? Number(((failed / denominator) * 100).toFixed(2)) : 0;

  const durations = results
    .filter((r) => r.status === 'PASSED' || r.status === 'FAILED')
    .map((r) => r.executionTimeMs);
  const avgDurationMs =
    durations.length > 0
      ? Math.round(durations.reduce((sum, d) => sum + d, 0) / durations.length)
      : 0;
  const minDurationMs = durations.length > 0 ? Math.min(...durations) : 0;
  const maxDurationMs = durations.length > 0 ? Math.max(...durations) : 0;

  const gateFailureReasons: string[] = [...(extra.infraErrors || [])];
  if (executed === 0) {
    gateFailureReasons.push('Zero tests executed.');
  }
  if (passPercentage < APPIUM_CONFIG.minPassPercentage) {
    gateFailureReasons.push(
      `Pass rate ${passPercentage}% is below required threshold ${APPIUM_CONFIG.minPassPercentage}%.`
    );
  }
  if (criticalFailureRatePct > APPIUM_CONFIG.maxCriticalFailurePct) {
    gateFailureReasons.push(
      `Critical test failure rate ${criticalFailureRatePct}% exceeded allowed ${APPIUM_CONFIG.maxCriticalFailurePct}%.`
    );
  }

  const metrics: ExecutionSummaryMetrics = {
    totalTests,
    executed,
    passed,
    failed,
    skipped,
    blocked,
    criticalTotal,
    criticalFailed,
    criticalFailureRatePct,
    passPercentage,
    failPercentage,
    totalDurationMs: totalWallMs,
    avgDurationMs,
    minDurationMs,
    maxDurationMs,
    qualityGatePassed: gateFailureReasons.length === 0,
    gateFailureReasons,
  };

  const moduleMap = new Map<
    ModuleName,
    {
      total: number;
      executed: number;
      passed: number;
      failed: number;
      skipped: number;
      blocked: number;
      durationSum: number;
    }
  >();

  for (const r of results) {
    if (!moduleMap.has(r.module)) {
      moduleMap.set(r.module, {
        total: 0,
        executed: 0,
        passed: 0,
        failed: 0,
        skipped: 0,
        blocked: 0,
        durationSum: 0,
      });
    }
    const entry = moduleMap.get(r.module)!;
    entry.total += 1;
    if (r.status === 'PASSED') {
      entry.passed += 1;
      entry.executed += 1;
      entry.durationSum += r.executionTimeMs;
    } else if (r.status === 'FAILED') {
      entry.failed += 1;
      entry.executed += 1;
      entry.durationSum += r.executionTimeMs;
    } else if (r.status === 'SKIPPED') {
      entry.skipped += 1;
    } else if (r.status === 'BLOCKED') {
      entry.blocked += 1;
    }
  }

  const moduleBreakdown = Array.from(moduleMap.entries()).map(([module, stats]) => ({
    module,
    total: stats.total,
    executed: stats.executed,
    passed: stats.passed,
    failed: stats.failed,
    skipped: stats.skipped,
    blocked: stats.blocked,
    passRatePct:
      stats.executed > 0 ? Number(((stats.passed / stats.executed) * 100).toFixed(2)) : 0,
    avgDurationMs: stats.executed > 0 ? Math.round(stats.durationSum / stats.executed) : 0,
  }));

  return {
    environment,
    metrics,
    moduleBreakdown,
    results,
    appiumServerLogPath: extra.appiumServerLogPath,
    deviceFullLogPath: extra.deviceFullLogPath,
  };
}
