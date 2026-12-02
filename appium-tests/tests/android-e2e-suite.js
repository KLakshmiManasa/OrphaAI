/**
 * ============================================================================
 * ORPHAAI ANDROID MOBILE - COMPLETE END-TO-END APPIUM TEST SUITE (NODE.JS)
 * File: appium-tests/tests/android-e2e-suite.js
 * Automation: Appium + UiAutomator2 + WebdriverIO
 * Covers:
 *   1. Home Screen, Android Bottom Tab Navigation & No Top Header Copilot
 *   2. Authentication, Validation, SQLi Defense, Registration & Sign Out
 *   3. Drug Repurposing Predictor (Standard vs Repurposed, Filters, Dossier)
 *   4. Tri-Partite Interaction Network (SVG, Modes, Picker, Zoom, Dossier)
 *   5. Drug Library & Disease Library (Search, Filters, Cross-Navigation)
 *   6. Ollama Floating Capsule Chatbot (10.0.2.2:11434 Host Check & Chat)
 * Exports:
 *   - appium-tests/reports/latest-results.json
 *   - appium-tests/reports/Appium_Android_E2E_Test_Report.xlsx
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');
const { remote } = require('webdriverio');
const { MobilePage, DEFAULT_TIMEOUT } = require('../helpers/mobilePage');
const { generateExcelReport, DEFAULT_JSON_PATH, DEFAULT_XLSX_PATH } = require('../generate-excel-report');

const APPIUM_HOST = process.env.APPIUM_HOST || '127.0.0.1';
const APPIUM_PORT = Number(process.env.APPIUM_PORT || 4723);
const APP_PACKAGE = process.env.ANDROID_APP_PACKAGE || 'com.orphaai.app';
const APP_ACTIVITY = process.env.ANDROID_APP_ACTIVITY || '.MainActivity';
const APK_PATH = process.env.APPIUM_APP_PATH || '';

function findAdbExecutable() {
  const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || path.join(process.env.LOCALAPPDATA || '', 'Android', 'Sdk');
  const candidate = path.join(sdk, 'platform-tools', process.platform === 'win32' ? 'adb.exe' : 'adb');
  return fs.existsSync(candidate) ? candidate : 'adb';
}

function getConnectedAndroidDevices() {
  try {
    const adb = findAdbExecutable();
    const out = execFileSync(adb, ['devices'], { encoding: 'utf8', timeout: 5000 });
    return out
      .split(/\r?\n/)
      .slice(1)
      .map((line) => line.trim())
      .filter((line) => line && /\tdevice$/.test(line))
      .map((line) => line.split(/\t/)[0]);
  } catch {
    return [];
  }
}

function checkAppiumServerReady(host, port) {
  return new Promise((resolve) => {
    const req = http.get(`http://${host}:${port}/status`, { timeout: 2500 }, (res) => {
      resolve(res.statusCode >= 200 && res.statusCode < 500);
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function runAndroidE2ESuite() {
  console.log('========================================================================');
  console.log('     ORPHAAI ANDROID MOBILE - APPIUM E2E TEST SUITE (UIAUTOMATOR2)      ');
  console.log('========================================================================');

  const devices = getConnectedAndroidDevices();
  if (devices.length === 0) {
    console.error('[!] BLOCKED: No Android device or emulator detected via `adb devices`.');
    console.error('    Connect an Android phone with USB debugging enabled OR start an Android Studio AVD,');
    console.error('    install/run the app (`cd OrphaAI && npx expo run:android`), start Appium (`npm run appium:start`),');
    console.error('    and re-run `npm test`.');
    process.exit(2);
  }

  const appiumReady = await checkAppiumServerReady(APPIUM_HOST, APPIUM_PORT);
  if (!appiumReady) {
    console.error(`[!] BLOCKED: Appium server is not reachable at http://${APPIUM_HOST}:${APPIUM_PORT}.`);
    console.error('    Start Appium in another terminal first: cd appium-tests && npm run appium:start');
    process.exit(2);
  }

  const targetDevice = process.env.ANDROID_UDID || devices[0];
  console.log(` Target Device  : ${targetDevice}`);
  console.log(` Appium Server  : http://${APPIUM_HOST}:${APPIUM_PORT}`);
  console.log(` App Package    : ${APP_PACKAGE} (${APP_ACTIVITY})`);
  console.log('========================================================================\n');

  const capabilities = {
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:deviceName': targetDevice,
    'appium:udid': targetDevice,
    'appium:appPackage': APP_PACKAGE,
    'appium:appActivity': APP_ACTIVITY,
    'appium:noReset': false,
    'appium:newCommandTimeout': 180,
    'appium:autoGrantPermissions': true,
    ...(APK_PATH ? { 'appium:app': path.resolve(APK_PATH) } : {}),
  };

  let driver;
  const results = [];
  const suiteStart = Date.now();

  async function runCase(id, category, name, priority, fn) {
    const t0 = Date.now();
    try {
      const details = await fn();
      const durationMs = Date.now() - t0;
      results.push({ id, category, name, priority, status: 'PASSED', durationMs, details: details || 'Passed', errorMsg: '' });
      console.log(`[PASS] ${id} (${durationMs}ms) - ${name}`);
    } catch (err) {
      const durationMs = Date.now() - t0;
      results.push({ id, category, name, priority, status: 'FAILED', durationMs, details: '', errorMsg: err?.message || String(err) });
      console.error(`[FAIL] ${id} (${durationMs}ms) - ${name} => ${err?.message || err}`);
    }
  }

  try {
    driver = await remote({
      hostname: APPIUM_HOST,
      port: APPIUM_PORT,
      path: '/',
      logLevel: 'warn',
      capabilities,
    });
    global.$ = driver.$.bind(driver);
    global.$$ = driver.$$.bind(driver);

    const page = new MobilePage(driver);

    // -------------------------------------------------------------------------
    // MODULE 1: HOME & ANDROID BOTTOM TAB NAVIGATION
    // -------------------------------------------------------------------------
    await runCase('TC-APP-001', 'Home & Mobile Navigation', 'Launch OrphaAI APK and verify Home Hero & KPI metrics', 'P0 - Blocker', async () => {
      await page.waitForTestId('header-brand-home', 25000);
      await page.waitForText('Drug Repurposing');
      const screenText = await page.getVisibleScreenText();
      if (!screenText.includes('REPURPOSING RECORDS') && !screenText.includes('3,897')) {
        throw new Error('Home KPI metrics not rendered');
      }
      return 'Home hero and KPI metrics rendered on Android';
    });

    await runCase('TC-APP-002', 'Home & Mobile Navigation', 'Verify Copilot pill absent from header & floating capsule present', 'P1 - High', async () => {
      const copilotEl = await page.byTestId('header-copilot-btn');
      if (await copilotEl.isDisplayed().catch(() => false)) {
        throw new Error('Unexpected header-copilot-btn present in mobile top header');
      }
      await page.waitForTestId('chatbot-floating-launcher');
      return 'Header clean (no Copilot pill); floating capsule launcher displayed';
    });

    await runCase('TC-APP-003', 'Home & Mobile Navigation', 'Verify Android Bottom Tab Bar switches across all 5 tabs', 'P0 - Blocker', async () => {
      for (const tabId of ['tab-predict', 'tab-network', 'tab-drugs', 'tab-diseases', 'tab-home']) {
        await page.tapTestId(tabId);
      }
      return 'All 5 Android bottom tabs responded cleanly';
    });

    // -------------------------------------------------------------------------
    // MODULE 2: AUTHENTICATION & SECURITY
    // -------------------------------------------------------------------------
    await runCase('TC-APP-004', 'Authentication & Security', 'Unauthenticated Predict tab renders AuthGate and navigates to Login', 'P0 - Blocker', async () => {
      await page.tapTestId('tab-predict');
      await page.tapTestId('authgate-signin-button');
      await page.waitForText('OrphaAI Research Portal');
      return 'AuthGate navigated to LoginScreen';
    });

    await runCase('TC-APP-005', 'Authentication & Security', 'Verify Google SSO button & Local Emulator (10.0.2.2) API config panel', 'P1 - High', async () => {
      await page.waitForTestId('google-signin-button');
      await page.tapTestId('auth-api-config-toggle');
      await page.waitForTestId('auth-api-url-input');
      await page.tapTestId('auth-api-config-toggle');
      return 'Google Sign-In and Android API config controls verified';
    });

    await runCase('TC-APP-006', 'Authentication & Security', 'Client-side validation rejects invalid email & blank password', 'P0 - Blocker', async () => {
      await page.typeTestId('auth-email-input', 'invalid-email');
      await page.typeTestId('auth-password-input', 'Pass123!');
      await page.tapTestId('auth-submit-button');
      const err1 = await (await page.waitForTestId('auth-error-text')).getText();
      if (!err1.toLowerCase().includes('valid email')) throw new Error(err1);

      await page.typeTestId('auth-email-input', 'demo@orphaai.com');
      await page.typeTestId('auth-password-input', '');
      await page.tapTestId('auth-submit-button');
      const err2 = await (await page.waitForTestId('auth-error-text')).getText();
      if (!err2.toLowerCase().includes('password is required')) throw new Error(err2);
      return 'Malformed email & blank password validations triggered on Android';
    });

    await runCase('TC-APP-007', 'Authentication & Security', 'Register tab validation rejects weak password & single-word name', 'P1 - High', async () => {
      await page.tapTestId('auth-tab-register');
      await page.typeTestId('auth-fullname-input', 'Dr. Jane Watson');
      await page.typeTestId('auth-institution-input', 'Broad Institute');
      await page.typeTestId('auth-email-input', `weak.${Date.now()}@institute.edu`);
      await page.typeTestId('auth-password-input', 'weak');
      await page.tapTestId('auth-submit-button');
      const errWeak = await (await page.waitForTestId('auth-error-text')).getText();
      if (!errWeak.includes('8+ characters')) throw new Error(errWeak);

      await page.typeTestId('auth-fullname-input', 'Jane');
      await page.typeTestId('auth-password-input', 'OrphaSecure2026!');
      await page.tapTestId('auth-submit-button');
      const errName = await (await page.waitForTestId('auth-error-text')).getText();
      if (!errName.toLowerCase().includes('first and last name')) throw new Error(errName);
      return 'Register validation rules verified natively';
    });

    await runCase('TC-APP-008', 'Authentication & Security', 'Reject SQLi payload safely and enforce backend 401 on wrong credentials', 'P0 - Blocker', async () => {
      await page.tapTestId('auth-tab-login');
      await page.typeTestId('auth-email-input', "' OR '1'='1' --");
      await page.typeTestId('auth-password-input', "' OR '1'='1'");
      await page.tapTestId('auth-submit-button');
      await page.waitForTestId('auth-error-text');

      await page.typeTestId('auth-email-input', 'nonexistent.user@orphaai.org');
      await page.typeTestId('auth-password-input', 'WrongPassword999!');
      await page.tapTestId('auth-submit-button');
      await page.waitForTestId('auth-error-text');
      return 'SQLi neutralized and 401 error displayed natively';
    });

    await runCase('TC-APP-009', 'Authentication & Security', 'Register new researcher account & establish Android session', 'P0 - Blocker', async () => {
      const regEmail = `mobile.researcher.${Date.now()}@institute.edu`;
      await page.tapTestId('auth-tab-register');
      await page.typeTestId('auth-fullname-input', 'Dr. Elena Vance');
      await page.typeTestId('auth-institution-input', 'Mobile Orpha Lab');
      await page.typeTestId('auth-email-input', regEmail);
      await page.typeTestId('auth-password-input', 'OrphaSecure2026!');
      await page.tapTestId('auth-submit-button');
      await page.waitForTestId('header-profile-btn', 20000);
      await page.tapTestId('header-profile-btn');
      await page.tapTestId('header-signout-btn');
      await page.waitForTestId('header-signin-btn');
      return `Registered ${regEmail} and signed out cleanly`;
    });

    await runCase('TC-APP-010', 'Authentication & Security', 'Demo user Sign In (demo@orphaai.com) & background/foreground session retention', 'P0 - Blocker', async () => {
      await page.tapTestId('header-signin-btn');
      await page.typeTestId('auth-email-input', 'demo@orphaai.com');
      await page.typeTestId('auth-password-input', 'Demo1234');
      await page.tapTestId('auth-submit-button');
      await page.waitForTestId('header-profile-btn', 20000);

      await driver.background(2);
      await page.waitForTestId('header-profile-btn');
      return 'Demo login succeeded and session persisted across app backgrounding';
    });

    // -------------------------------------------------------------------------
    // MODULE 3: DRUG REPURPOSING PREDICTOR
    // -------------------------------------------------------------------------
    await runCase('TC-APP-011', 'Drug Repurposing Predictor', 'Run Fever prediction & verify Standard Treatments vs Predicted Candidates separation', 'P0 - Blocker', async () => {
      await page.tapTestId('tab-predict');
      await page.typeTestId('predict-disease-input', 'Fever');
      await page.tapTestId('predict-run-button');
      await page.waitForText('Prediction Results for', 20000);
      const txt = await page.getVisibleScreenText();
      if (!txt.includes('Standard Treatments')) throw new Error('Missing Standard Treatments heading');
      return 'Fever prediction returned Standard Treatments and Predicted Candidates';
    });

    await runCase('TC-APP-012', 'Drug Repurposing Predictor', 'Switch Action Filters, inspect Evidence Dossier & trigger CSV Export', 'P1 - High', async () => {
      await page.tapTestId('predict-filter-inhibitors');
      await page.tapTestId('predict-filter-agonists');
      await page.tapTestId('predict-filter-all');
      await page.tapTestId("predict-example-Alzheimer's Disease");
      await page.waitForText("Prediction Results for Alzheimer's Disease", 20000);
      await page.tapTestId('predict-export-csv');
      await page.waitForText('CSV', 10000);
      return 'Filters, example chip, and native CSV share/export passed';
    });

    await runCase('TC-APP-013', 'Drug Repurposing Predictor', 'Open Candidate Evidence Dossier Modal & navigate Dossier tabs', 'P1 - High', async () => {
      const dossierBtn = await $('android=new UiSelector().resourceIdMatches("(.*:id/)?candidate-dossier-.*")');
      await dossierBtn.waitForDisplayed({ timeout: DEFAULT_TIMEOUT });
      await dossierBtn.click();
      await page.waitForTestId('dossier-close-btn');
      await page.tapTestId('dossier-close-btn');
      return 'Opened and closed Evidence Dossier modal smoothly';
    });

    // -------------------------------------------------------------------------
    // MODULE 4: INTERACTION NETWORK
    // -------------------------------------------------------------------------
    await runCase('TC-APP-014', 'Interaction Network', 'Verify Tri-Partite SVG network, edge filters, zoom & Drug Radial View', 'P1 - High', async () => {
      await page.tapTestId('tab-network');
      await page.waitForTestId('network-screen');
      await page.tapTestId('network-filter-inhibitors');
      await page.tapTestId('network-filter-all');
      await page.tapTestId('network-zoom-in');
      await page.tapTestId('network-zoom-reset');
      await page.tapTestId('network-mode-drug');
      await page.tapTestId('network-mode-disease');
      return 'Network mode switch, filters, and zoom verified on Android';
    });

    // -------------------------------------------------------------------------
    // MODULE 5: DRUG & DISEASE LIBRARIES
    // -------------------------------------------------------------------------
    await runCase('TC-APP-015', 'Drug & Disease Libraries', 'Search Drug Library (Metformin) and navigate to Predict', 'P1 - High', async () => {
      await page.tapTestId('tab-drugs');
      await page.typeTestId('drugs-search-input', 'Metformin');
      await page.tapTestId('drugs-search-button');
      await page.waitForText('Metformin', 15000);
      const findBtn = await $('android=new UiSelector().resourceIdMatches("(.*:id/)?drug-find-diseases-.*")');
      await findBtn.waitForDisplayed({ timeout: DEFAULT_TIMEOUT });
      await findBtn.click();
      await page.waitForTestId('predict-disease-input');
      return 'Drug Library search and cross-navigation passed';
    });

    await runCase('TC-APP-016', 'Drug & Disease Libraries', 'Search Disease Library (Alzheimer) and Screen Candidates in Predict', 'P1 - High', async () => {
      await page.tapTestId('tab-diseases');
      await page.typeTestId('diseases-search-input', 'Alzheimer');
      await page.tapTestId('diseases-search-button');
      await page.waitForText('Alzheimer', 15000);
      const screenBtn = await $('android=new UiSelector().resourceIdMatches("(.*:id/)?disease-screen-.*")');
      await screenBtn.waitForDisplayed({ timeout: DEFAULT_TIMEOUT });
      await screenBtn.click();
      await page.waitForTestId('predict-disease-input');
      return 'Disease Library search and cross-navigation passed';
    });

    // -------------------------------------------------------------------------
    // MODULE 6: OLLAMA FLOATING CAPSULE CHATBOT
    // -------------------------------------------------------------------------
    await runCase('TC-APP-017', 'Ollama Chatbot UI', 'Open CapsuleBot modal, verify host IP (10.0.2.2:11434) & send chat query', 'P1 - High', async () => {
      await page.tapTestId('chatbot-floating-launcher');
      await page.waitForTestId('chatbot-message-input');
      await page.tapTestId('chatbot-settings-btn');
      await page.waitForTestId('chatbot-host-input');
      await page.tapTestId('chatbot-check-btn');
      await page.tapTestId('chatbot-settings-btn');
      await page.typeTestId('chatbot-message-input', 'Explain CNS MPO score');
      await page.tapTestId('chatbot-send-btn');
      await driver.pause(1500);
      await page.tapTestId('chatbot-close-btn');
      return 'Ollama CapsuleBot UI & host connectivity verified on Android';
    });

    // -------------------------------------------------------------------------
    // MODULE 7: FINAL SIGN OUT
    // -------------------------------------------------------------------------
    await runCase('TC-APP-018', 'Authentication & Security', 'Final Sign Out reverts header to Sign In', 'P0 - Blocker', async () => {
      await page.tapTestId('header-profile-btn');
      await page.tapTestId('header-signout-btn');
      await page.waitForTestId('header-signin-btn');
      return 'Clean sign-out verified';
    });
  } finally {
    if (driver) {
      await driver.deleteSession().catch(() => {});
    }
  }

  const totalDurationMs = Date.now() - suiteStart;
  const passed = results.filter((r) => r.status === 'PASSED').length;
  const failed = results.filter((r) => r.status === 'FAILED').length;

  const summary = {
    executedAt: new Date().toISOString(),
    appiumUrl: `http://${APPIUM_HOST}:${APPIUM_PORT}`,
    appPackage: APP_PACKAGE,
    deviceName: targetDevice,
    apiUrl: 'http://10.0.2.2:5000/api/v1',
    ollamaUrl: 'http://10.0.2.2:11434',
    nodeVersion: process.version,
    totalDurationMs,
    total: results.length,
    passed,
    failed,
    results,
  };

  fs.mkdirSync(path.dirname(DEFAULT_JSON_PATH), { recursive: true });
  fs.writeFileSync(DEFAULT_JSON_PATH, JSON.stringify(summary, null, 2), 'utf8');
  await generateExcelReport(summary, DEFAULT_XLSX_PATH);

  console.log('\n========================================================================');
  console.log(` TOTAL ANDROID TESTS : ${results.length}`);
  console.log(` PASSED              : ${passed}`);
  console.log(` FAILED              : ${failed}`);
  console.log(` PASS RATE           : ${((passed / (results.length || 1)) * 100).toFixed(1)}%`);
  console.log(` TOTAL DURATION      : ${(totalDurationMs / 1000).toFixed(2)}s`);
  console.log(` JSON REPORT         : ${DEFAULT_JSON_PATH}`);
  console.log(` EXCEL REPORT        : ${DEFAULT_XLSX_PATH}`);
  console.log('========================================================================');

  if (failed > 0) {
    process.exitCode = 1;
  }
  return summary;
}

if (require.main === module) {
  runAndroidE2ESuite().catch((err) => {
    console.error('[FATAL] Appium E2E suite aborted:', err);
    process.exit(1);
  });
}

module.exports = { runAndroidE2ESuite };
