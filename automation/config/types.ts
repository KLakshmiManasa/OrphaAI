export type TestPriority = 'Critical' | 'High' | 'Medium' | 'Low';

export type TestStatus = 'PASSED' | 'FAILED' | 'SKIPPED' | 'BLOCKED';

export type ModuleName =
  | 'Authentication'
  | 'Authorization'
  | 'Registration'
  | 'Profile Management'
  | 'Navigation'
  | 'Dashboard'
  | 'Forms'
  | 'CRUD Operations'
  | 'Search'
  | 'Filters'
  | 'Input Validation'
  | 'Error Handling'
  | 'Session Management'
  | 'Notifications'
  | 'File Upload'
  | 'Offline Handling'
  | 'Accessibility'
  | 'Responsive UI'
  | 'Performance Smoke Tests'
  | 'Regression Suite';

export interface TestCaseDefinition {
  testCaseId: string;
  module: ModuleName;
  testName: string;
  priority: TestPriority;
  preconditions: string;
  testSteps: string[];
  testData: Record<string, unknown>;
  expectedResult: string;
  executorKey: string;
  tags?: string[];
  skipReason?: string;
}

export interface TestExecutionRecord {
  testCaseId: string;
  module: ModuleName;
  testName: string;
  priority: TestPriority;
  preconditions: string;
  testSteps: string;
  testData: string;
  expectedResult: string;
  actualResult: string;
  status: TestStatus;
  passFail: 'PASS' | 'FAIL' | 'SKIP' | 'BLOCKED';
  executionTimeMs: number;
  retries: number;
  workerId: string;
  screenshotPath?: string;
  deviceScreenshotPath?: string;
  stackTrace?: string;
  failureReason?: string;
  deviceLogPath?: string;
  appiumLogPath?: string;
  timestamp: string;
}

export interface DeviceEnvironmentInfo {
  deviceName: string;
  udid: string;
  androidVersion: string;
  apiLevel: string;
  appPackage: string;
  appActivity: string;
  apkVersion: string;
  apkVersionCode: string;
  appiumUrl: string;
  apiBaseUrl: string;
  ollamaUrl: string;
  buildNumber: string;
  gitCommit: string;
  gitBranch: string;
  repository: string;
  executionDate: string;
  hostPlatform: string;
  nodeVersion: string;
}

export interface ExecutionSummaryMetrics {
  totalTests: number;
  executed: number;
  passed: number;
  failed: number;
  skipped: number;
  blocked: number;
  criticalTotal: number;
  criticalFailed: number;
  criticalFailureRatePct: number;
  passPercentage: number;
  failPercentage: number;
  totalDurationMs: number;
  avgDurationMs: number;
  minDurationMs: number;
  maxDurationMs: number;
  qualityGatePassed: boolean;
  gateFailureReasons: string[];
}

export interface FullExecutionReport {
  environment: DeviceEnvironmentInfo;
  metrics: ExecutionSummaryMetrics;
  moduleBreakdown: Array<{
    module: ModuleName;
    total: number;
    executed: number;
    passed: number;
    failed: number;
    skipped: number;
    blocked: number;
    passRatePct: number;
    avgDurationMs: number;
  }>;
  results: TestExecutionRecord[];
  appiumServerLogPath?: string;
  deviceFullLogPath?: string;
}

export interface HistoricalBuildRecord {
  buildNumber: string;
  executionDate: string;
  gitCommit: string;
  gitBranch: string;
  apkVersion: string;
  deviceName: string;
  androidVersion: string;
  totalTests: number;
  executed: number;
  passed: number;
  failed: number;
  skipped: number;
  blocked: number;
  passPercentage: number;
  totalDurationMs: number;
  qualityGatePassed: boolean;
  reportRelativeUrl: string;
}
