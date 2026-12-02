import path from 'path';

export const AUTOMATION_ROOT = path.resolve(__dirname, '..', '..');
export const REPO_ROOT = path.resolve(AUTOMATION_ROOT, '..');
export const TEST_RESULTS_ROOT = path.resolve(
  process.env.TEST_RESULTS_DIR || path.join(REPO_ROOT, 'Test Results')
);

export const APPIUM_CONFIG = {
  appiumHost: process.env.APPIUM_HOST || '127.0.0.1',
  appiumPort: Number(process.env.APPIUM_PORT || 4723),
  appiumBasePath: process.env.APPIUM_BASE_PATH || '/',
  appPackage: process.env.ANDROID_APP_PACKAGE || 'com.orphaai.app',
  appActivity: process.env.ANDROID_APP_ACTIVITY || '.MainActivity',
  apkPath: process.env.APPIUM_APP_PATH
    ? path.resolve(process.env.APPIUM_APP_PATH)
    : path.join(REPO_ROOT, 'OrphaAI', 'android', 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk'),
  apiBaseUrl: process.env.ORPHAAI_API_BASE || 'http://10.0.2.2:5000/api/v1',
  hostApiBaseUrl: process.env.HOST_API_BASE || 'http://127.0.0.1:5000/api/v1',
  ollamaBaseUrl: process.env.ORPHAAI_OLLAMA_URL || 'http://10.0.2.2:11434',
  defaultTimeoutMs: Number(process.env.APPIUM_TIMEOUT_MS || 12000),
  shortTimeoutMs: Number(process.env.APPIUM_SHORT_TIMEOUT_MS || 3500),
  newCommandTimeoutSec: Number(process.env.APPIUM_NEW_CMD_TIMEOUT || 300),
  maxRetries: Number(process.env.APPIUM_MAX_RETRIES ?? 1),
  workerCount: Number(process.env.APPIUM_WORKERS || 1),
  minPassPercentage: Number(process.env.MIN_PASS_PERCENTAGE || 95),
  maxCriticalFailurePct: Number(process.env.MAX_CRITICAL_FAIL_PCT || 5),
  captureMilestoneScreenshots: (process.env.CAPTURE_MILESTONE_SCREENSHOTS || 'true') === 'true',
  paths: {
    automationRoot: AUTOMATION_ROOT,
    repoRoot: REPO_ROOT,
    testResultsRoot: TEST_RESULTS_ROOT,
    excelDir: path.join(TEST_RESULTS_ROOT, 'Excel'),
    htmlDir: path.join(TEST_RESULTS_ROOT, 'HTML'),
    jsonDir: path.join(TEST_RESULTS_ROOT, 'JSON'),
    screenshotsDir: path.join(TEST_RESULTS_ROOT, 'Screenshots'),
    logsDir: path.join(TEST_RESULTS_ROOT, 'Logs'),
    summaryDir: path.join(TEST_RESULTS_ROOT, 'Summary'),
    localScreenshotsDir: path.join(AUTOMATION_ROOT, 'screenshots'),
    localLogsDir: path.join(AUTOMATION_ROOT, 'logs'),
    pagesOutDir: path.resolve(process.env.GH_PAGES_OUT_DIR || path.join(REPO_ROOT, 'gh-pages-site')),
  },
  credentials: {
    demoEmail: process.env.ORPHAAI_DEMO_EMAIL || 'demo@orphaai.com',
    demoPassword: process.env.ORPHAAI_DEMO_PASSWORD || 'Demo1234',
    adminEmail: process.env.ORPHAAI_ADMIN_EMAIL || 'admin@orphaai.com',
    adminPassword: process.env.ORPHAAI_ADMIN_PASSWORD || 'Admin1234!',
  },
};
