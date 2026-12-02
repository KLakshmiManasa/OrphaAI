import path from 'path';
import { APPIUM_CONFIG, AUTOMATION_ROOT, REPO_ROOT, TEST_RESULTS_ROOT } from './appium.config';

const FORBIDDEN_LOCAL_HOSTS = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/i;

export function resolveValidatedBaseUrl(): string {
  const raw = (process.env.BASE_URL || '').trim();
  if (!raw) {
    throw new Error(
      'CONFIGURATION_ERROR: BASE_URL environment variable is required (e.g., BASE_URL=https://<username>.github.io/<repo>/). Localhost defaults are forbidden.'
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`CONFIGURATION_ERROR: Invalid BASE_URL "${raw}". Must be a valid HTTPS GitHub Pages URL.`);
  }

  if (FORBIDDEN_LOCAL_HOSTS.test(parsed.hostname)) {
    throw new Error(
      `POLICY_VIOLATION: BASE_URL "${raw}" points to a local address (${parsed.hostname}). Running Selenium against localhost/local dev servers is forbidden.`
    );
  }

  const isGitHubPages = parsed.hostname.endsWith('.github.io');
  const allowPreview = (process.env.ALLOW_PREVIEW_URL || 'false') === 'true';
  if (!isGitHubPages && !allowPreview) {
    throw new Error(
      `POLICY_VIOLATION: BASE_URL "${raw}" is not a GitHub Pages (*.github.io) URL and ALLOW_PREVIEW_URL=true is not explicitly configured.`
    );
  }

  return raw.endsWith('/') ? raw : `${raw}/`;
}

export const SELENIUM_CONFIG = {
  get baseUrl(): string {
    return resolveValidatedBaseUrl();
  },
  headless: process.env.HEADLESS !== 'false',
  explicitWaitMs: Number(process.env.SELENIUM_TIMEOUT_MS || 15000),
  shortWaitMs: Number(process.env.SELENIUM_SHORT_WAIT_MS || 4000),
  maxRetries: Number(process.env.SELENIUM_MAX_RETRIES ?? 1),
  workerCount: Number(process.env.SELENIUM_WORKERS || 4),
  deployWaitMaxSec: Number(process.env.DEPLOY_WAIT_TIMEOUT_SEC || 180),
  minPassPercentage: Number(process.env.MIN_PASS_PERCENTAGE || 95),
  maxCriticalFailurePct: Number(process.env.MAX_CRITICAL_FAIL_PCT || 5),
  apiBaseUrl: process.env.ORPHAAI_API_BASE || 'https://orphaai-backend-nebu.onrender.com/api/v1',
  credentials: APPIUM_CONFIG.credentials,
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
    localScreenshotsDir: path.join(AUTOMATION_ROOT, 'screenshots', 'web'),
    localLogsDir: path.join(AUTOMATION_ROOT, 'logs', 'web'),
    pagesOutDir: path.resolve(process.env.GH_PAGES_OUT_DIR || path.join(REPO_ROOT, 'gh-pages-site')),
  },
};
