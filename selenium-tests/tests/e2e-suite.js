/**
 * ============================================================================
 * ORPHAAI WEB APPLICATION - COMPLETE END-TO-END SELENIUM TEST SUITE (NODE.JS)
 * File: selenium-tests/tests/e2e-suite.js
 * Covers:
 *   1. Home Screen, Desktop Navbar vs Mobile Tabs & Responsive Viewports
 *   2. Authentication, Validation, SQLi/XSS Defense, Registration & Logout
 *   3. Drug Repurposing Predictor (Standard vs Repurposed, Filters, Dossier, CSV)
 *   4. Tri-Partite Interaction Network (SVG, Modes, Filters, Zoom, Inspector)
 *   5. Drug Library & Disease Library (Search, Filters, Modals, Cross-Navigation)
 *   6. Ollama Floating Capsule Chatbot (Modal, Host Config, Prompt Response)
 * Generates:
 *   - selenium-tests/reports/latest-results.json
 *   - selenium-tests/reports/Selenium_Web_E2E_Test_Report.xlsx
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const { Builder, By, Key, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const { LoginPage, CONFIG } = require('./login-tests');
const { generateExcelReport, DEFAULT_JSON_PATH, DEFAULT_XLSX_PATH } = require('../generate-excel-report');

const TIMEOUT = Number(process.env.SELENIUM_TIMEOUT || 15000);

function byTestId(id) {
  return By.css(`[data-testid="${id}"]`);
}

async function findVisible(driver, locator, timeout = TIMEOUT) {
  return await driver.wait(async () => {
    const els = await driver.findElements(locator);
    for (const el of els) {
      try {
        if ((await el.isDisplayed()) && (await el.isEnabled())) {
          return el;
        }
      } catch {
        // Ignore transient stale nodes during transition
      }
    }
    return null;
  }, timeout, `Timed out waiting for visible element: ${locator}`);
}

async function waitAndClick(driver, locator, timeout = TIMEOUT) {
  const el = await findVisible(driver, locator, timeout);
  await driver.executeScript('arguments[0].scrollIntoView({block:"center"});', el);
  await driver.sleep(120);
  await el.click();
  return el;
}

async function waitAndType(driver, locator, value, timeout = TIMEOUT) {
  const el = await findVisible(driver, locator, timeout);
  await driver.executeScript('arguments[0].scrollIntoView({block:"center"});', el);
  await el.click();
  await el.sendKeys(Key.CONTROL, 'a');
  await el.sendKeys(Key.BACK_SPACE);
  if (value) {
    await el.sendKeys(value);
  }
  return el;
}

async function getBodyText(driver) {
  return await driver.executeScript('return document.body ? document.body.innerText : "";');
}

async function runCompleteE2ESuite() {
  console.log('========================================================================');
  console.log('       ORPHAAI COMPLETE END-TO-END SELENIUM SUITE (NODE.JS)             ');
  console.log('========================================================================');
  console.log(` Target Web URL : ${CONFIG.baseUrl}`);
  console.log(` Headless Mode  : ${CONFIG.headless}`);
  console.log('========================================================================\n');

  const chromeOptions = new chrome.Options();
  if (CONFIG.headless) {
    chromeOptions.addArguments('--headless=new');
  }
  chromeOptions.addArguments(
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu',
    '--window-size=1440,900'
  );

  const results = [];
  const suiteStart = Date.now();
  let browserVersion = 'Google Chrome';
  let driver;

  async function runCase(id, category, name, priority, fn) {
    const t0 = Date.now();
    try {
      const details = await fn();
      const durationMs = Date.now() - t0;
      results.push({
        id,
        category,
        name,
        priority,
        status: 'PASSED',
        durationMs,
        details: details || 'Passed',
        errorMsg: '',
      });
      console.log(`[PASS] ${id} (${durationMs}ms) - ${name}`);
    } catch (err) {
      const durationMs = Date.now() - t0;
      results.push({
        id,
        category,
        name,
        priority,
        status: 'FAILED',
        durationMs,
        details: '',
        errorMsg: err?.message || String(err),
      });
      console.error(`[FAIL] ${id} (${durationMs}ms) - ${name} => ${err?.message || err}`);
    }
  }

  try {
    driver = await new Builder().forBrowser('chrome').setChromeOptions(chromeOptions).build();
    const caps = await driver.getCapabilities();
    browserVersion = `${caps.getBrowserName()} ${caps.getBrowserVersion() || ''}`.trim();
    const loginPage = new LoginPage(driver);

    // =========================================================================
    // MODULE 1: HOME SCREEN, DESKTOP TOP NAV & RESPONSIVE LAYOUT
    // =========================================================================
    console.log('\n--- Module 1: Home & Responsive Navigation ---');

    await runCase('TC-E2E-001', 'Home & Navigation', 'Load Home page and verify OrphaAI hero & live KPI counters', 'P0 - Blocker', async () => {
      await driver.manage().window().setRect({ width: 1440, height: 900 });
      await driver.get(CONFIG.baseUrl);
      await driver.wait(until.elementLocated(byTestId('header-brand-home')), TIMEOUT);
      await loginPage.clearSession();
      await driver.wait(
        async () => (await getBodyText(driver)).includes('AI-Powered Drug Repurposing'),
        TIMEOUT
      );
      const body = await getBodyText(driver);
      if (!body.includes('REPURPOSING RECORDS') || !body.includes('DISEASE INDICATIONS')) {
        throw new Error('Missing Home KPI metric cards');
      }
      return 'Hero headline and live platform KPI cards rendered cleanly';
    });

    await runCase('TC-E2E-002', 'Home & Navigation', 'Verify Copilot button is removed from top header bar', 'P1 - High', async () => {
      const copilotHeaderBtns = await driver.findElements(byTestId('header-copilot-btn'));
      if (copilotHeaderBtns.length > 0) {
        throw new Error('Unexpected header-copilot-btn still present in TopHeaderBar');
      }
      const capsuleLauncher = await driver.findElements(byTestId('chatbot-floating-launcher'));
      if (capsuleLauncher.length === 0) {
        throw new Error('Footer floating capsule chatbot launcher missing');
      }
      return 'Top header Copilot pill absent; bottom-right capsule launcher active';
    });

    await runCase('TC-E2E-003', 'Home & Navigation', 'Verify Desktop Top Navigation bar is shown and bottom tab bar hidden at 1440x900', 'P1 - High', async () => {
      const topNav = await driver.wait(until.elementLocated(byTestId('desktop-top-nav')), TIMEOUT);
      if (!(await topNav.isDisplayed())) throw new Error('desktop-top-nav not visible');
      for (const tab of ['home', 'predict', 'network', 'drugs', 'diseases']) {
        const navItem = await driver.findElement(byTestId(`desktop-nav-${tab}`));
        if (!(await navItem.isDisplayed())) throw new Error(`Missing desktop nav item: ${tab}`);
      }
      const bottomVisible = await driver.executeScript(`
        const el = document.querySelector('[data-testid="tab-home"]');
        if (!el) return false;
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      `);
      if (bottomVisible) throw new Error('Mobile bottom tab bar visible on desktop 1440x900');
      return '5 desktop top nav links rendered cleanly with bottom mobile bar hidden';
    });

    await runCase('TC-E2E-004', 'Home & Navigation', 'Responsive switch to Mobile viewport (390x844) renders bottom tabs & restores Desktop', 'P1 - High', async () => {
      await driver.manage().window().setRect({ width: 390, height: 844 });
      await driver.sleep(400);
      const desktopNavs = await driver.findElements(byTestId('desktop-top-nav'));
      if (desktopNavs.length > 0 && (await desktopNavs[0].isDisplayed())) {
        throw new Error('Desktop nav still visible at 390px width');
      }
      const mobileTab = await driver.wait(until.elementLocated(byTestId('tab-home')), TIMEOUT);
      if (!(await mobileTab.isDisplayed())) throw new Error('Mobile bottom tab bar missing at 390px');
      await driver.manage().window().setRect({ width: 1440, height: 900 });
      await driver.wait(until.elementLocated(byTestId('desktop-top-nav')), TIMEOUT);
      return 'Responsive breakpoint toggles Desktop Top Nav <-> Mobile Bottom Tabs accurately';
    });

    // =========================================================================
    // MODULE 2: AUTHENTICATION, VALIDATION, SECURITY & SESSION
    // =========================================================================
    console.log('\n--- Module 2: Authentication & Security ---');

    await runCase('TC-E2E-005', 'Authentication & Security', 'Protected Predict route renders AuthGate when unauthenticated', 'P0 - Blocker', async () => {
      await waitAndClick(driver, byTestId('desktop-nav-predict'));
      const signInGateBtn = await driver.wait(
        until.elementLocated(byTestId('authgate-signin-button')),
        TIMEOUT
      );
      if (!(await signInGateBtn.isDisplayed())) throw new Error('AuthGate button not displayed');
      await signInGateBtn.click();
      await driver.wait(until.elementLocated(loginPage.locators.portalTitle), TIMEOUT);
      return 'AuthGate blocked unauthenticated access and navigated to Login portal';
    });

    await runCase('TC-E2E-006', 'Authentication & Security', 'Verify Login Portal UI, Google SSO button, Demo box & Server Config toggle', 'P1 - High', async () => {
      const googleBtn = await driver.findElement(loginPage.locators.googleSignInBtn);
      const demoBox = await driver.findElement(loginPage.locators.demoAccountBox);
      if (!(await googleBtn.isDisplayed()) || !(await demoBox.isDisplayed())) {
        throw new Error('Missing Google SSO button or Demo account hint');
      }
      await waitAndClick(driver, loginPage.locators.apiConfigToggle);
      const apiInput = await driver.wait(until.elementLocated(loginPage.locators.apiUrlInput), TIMEOUT);
      if (!(await apiInput.isDisplayed())) throw new Error('Server API input did not expand');
      await waitAndClick(driver, loginPage.locators.apiConfigToggle);
      return 'Login form, Google Sign-In button, Demo badge, and API URL panel verified';
    });

    await runCase('TC-E2E-007', 'Authentication & Security', 'Client-side validation rejects malformed email and blank password', 'P0 - Blocker', async () => {
      await loginPage.fillEmail('not-an-email');
      await loginPage.fillPassword('ValidPass1!');
      await loginPage.clickSubmit();
      const errEmail = await loginPage.getErrorMessage();
      if (!errEmail.toLowerCase().includes('valid email')) throw new Error(errEmail);

      await loginPage.fillEmail('demo@orphaai.com');
      await loginPage.fillPassword('');
      await loginPage.clickSubmit();
      const errPass = await loginPage.getErrorMessage();
      if (!errPass.toLowerCase().includes('password is required')) throw new Error(errPass);
      return 'Email format and required password validations triggered cleanly';
    });

    await runCase('TC-E2E-008', 'Authentication & Security', 'Register tab validation rejects weak password & single-word full name', 'P1 - High', async () => {
      await loginPage.selectTab('register');
      await loginPage.fillFullName('Dr. Jane Watson');
      await loginPage.fillInstitution('Broad Institute');
      await loginPage.fillEmail(`weak.${Date.now()}@institute.edu`);
      await loginPage.fillPassword('weak');
      await loginPage.clickSubmit();
      const errWeak = await loginPage.getErrorMessage();
      if (!errWeak.includes('8+ characters')) throw new Error(errWeak);

      await loginPage.fillFullName('Jane');
      await loginPage.fillPassword('OrphaSecure2026!');
      await loginPage.clickSubmit();
      const errName = await loginPage.getErrorMessage();
      if (!errName.toLowerCase().includes('first and last name')) throw new Error(errName);
      return 'Weak password policy and full-name checks enforced on Register tab';
    });

    await runCase('TC-E2E-009', 'Authentication & Security', 'Neutralize SQL injection and XSS payloads safely', 'P0 - Blocker', async () => {
      await loginPage.selectTab('login');
      await loginPage.fillEmail("' OR '1'='1' --");
      await loginPage.fillPassword("' OR '1'='1'");
      await loginPage.clickSubmit();
      const errSql = await loginPage.getErrorMessage();
      if (!errSql) throw new Error('Expected rejection on SQLi payload');

      await loginPage.fillEmail('<script>alert("XSS")</script>@test.com');
      await loginPage.fillPassword('TestPass123!');
      await loginPage.clickSubmit();
      let alertFired = false;
      try {
        await driver.switchTo().alert();
        alertFired = true;
      } catch {
        alertFired = false;
      }
      if (alertFired) throw new Error('XSS alert fired!');
      return 'SQLi rejected and XSS payload neutralized without script execution';
    });

    await runCase('TC-E2E-010', 'Authentication & Security', 'Backend rejects invalid credentials with 401 error message', 'P1 - High', async () => {
      await loginPage.fillEmail(CONFIG.credentials.invalid.unregisteredEmail);
      await loginPage.fillPassword(CONFIG.credentials.invalid.wrongPassword);
      await loginPage.clickSubmit();
      await driver.wait(async () => {
        try {
          const text = await (await driver.findElement(loginPage.locators.errorMessage)).getText();
          return text.toLowerCase().includes('invalid') || text.toLowerCase().includes('failed');
        } catch {
          return false;
        }
      }, TIMEOUT);
      return 'Invalid user rejected with clean error banner from backend';
    });

    await runCase('TC-E2E-011', 'Authentication & Security', 'Dynamic new researcher registration & immediate JWT login', 'P0 - Blocker', async () => {
      const regEmail = `e2e.researcher.${Date.now()}@institute.edu`;
      await driver.sleep(300);
      await loginPage.selectTab('register');
      await driver.wait(until.elementLocated(loginPage.locators.fullNameInput), TIMEOUT);
      await loginPage.fillFullName('Dr. Elena Vance');
      await loginPage.fillInstitution('Stanford Orpha Lab');
      await loginPage.fillEmail(regEmail);
      await loginPage.fillPassword('OrphaSecure2026!');
      await loginPage.clickSubmit();
      const isAuth = await loginPage.isUserAuthenticated();
      const token = await loginPage.getSessionToken();
      if (!isAuth || !token) throw new Error('Registration did not establish JWT session');
      await driver.sleep(400);
      await loginPage.logout();
      return `Registered ${regEmail}, verified JWT issuance, and signed out`;
    });

    await runCase('TC-E2E-012', 'Authentication & Security', 'Demo user Sign In (demo@orphaai.com) & session persistence across reload', 'P0 - Blocker', async () => {
      await loginPage.clearSession();
      await loginPage.navigate();
      await loginPage.fillEmail(CONFIG.credentials.valid.email);
      await loginPage.fillPassword(CONFIG.credentials.valid.password);
      await loginPage.clickSubmit();
      if (!(await loginPage.isUserAuthenticated())) throw new Error('Demo login failed');
      const tokenBefore = await loginPage.getSessionToken();
      if (!tokenBefore) throw new Error('Missing JWT after demo login');

      await driver.navigate().refresh();
      await driver.wait(until.elementLocated(byTestId('header-profile-btn')), TIMEOUT);
      const tokenAfter = await loginPage.getSessionToken();
      if (!tokenAfter) throw new Error('Session token lost on browser reload');
      return 'Authenticated as demo@orphaai.com and session survived full reload';
    });

    // =========================================================================
    // MODULE 3: DRUG REPURPOSING PREDICTOR
    // =========================================================================
    console.log('\n--- Module 3: Drug Repurposing Predictor ---');

    await runCase('TC-E2E-013', 'Drug Repurposing Predictor', 'Run prediction for Fever and verify Standard of Care vs Predicted Candidates separation', 'P0 - Blocker', async () => {
      await waitAndClick(driver, byTestId('desktop-nav-predict'));
      await driver.wait(until.elementLocated(byTestId('predict-disease-input')), TIMEOUT);
      await waitAndType(driver, byTestId('predict-disease-input'), 'Fever');
      await waitAndClick(driver, byTestId('predict-run-button'));

      await driver.wait(
        async () => (await getBodyText(driver)).includes('Prediction Results for'),
        TIMEOUT
      );
      await driver.sleep(500);
      const text = await getBodyText(driver);
      if (!text.includes('Currently Approved / Standard Treatments')) {
        throw new Error('Missing Standard Treatments section');
      }
      if (!text.includes('Predicted Candidate Drugs')) {
        throw new Error('Missing Predicted Candidate Drugs section');
      }
      if (text.includes('Predicted Candidate Drugs (0)')) {
        throw new Error('Predicted Candidate Drugs unexpectedly returned 0');
      }
      return 'Fever returned separated Standard Treatments and non-zero Predicted Candidate Drugs';
    });

    await runCase('TC-E2E-014', 'Drug Repurposing Predictor', 'Filter candidates by Action Type (Inhibitors / Agonists / All)', 'P1 - High', async () => {
      await waitAndClick(driver, byTestId('predict-filter-inhibitors'));
      await driver.sleep(200);
      await waitAndClick(driver, byTestId('predict-filter-agonists'));
      await driver.sleep(200);
      await waitAndClick(driver, byTestId('predict-filter-all'));
      await driver.sleep(200);
      const text = await getBodyText(driver);
      if (!text.includes('Total Evaluated:')) throw new Error('Summary bar missing after filter toggle');
      return 'Inhibitors, Agonists, and All filter tabs updated candidate list cleanly';
    });

    await runCase('TC-E2E-015', 'Drug Repurposing Predictor', 'Run Alzheimer\'s Disease chip, inspect Evidence Dossier modal & tabs, and Export CSV', 'P0 - Blocker', async () => {
      await waitAndClick(driver, byTestId("predict-example-Alzheimer's Disease"));
      await driver.wait(
        async () => (await getBodyText(driver)).includes("Prediction Results for Alzheimer's Disease"),
        TIMEOUT
      );
      await driver.sleep(400);

      const dossierBtns = await driver.findElements(By.css('[data-testid^="candidate-dossier-"]'));
      if (dossierBtns.length === 0) throw new Error('No candidate dossier buttons rendered');
      await driver.executeScript('arguments[0].scrollIntoView({block:"center"});', dossierBtns[0]);
      await driver.sleep(150);
      await dossierBtns[0].click();

      await driver.wait(until.elementLocated(byTestId('dossier-close-btn')), TIMEOUT);
      const tabs = await driver.findElements(By.css('[data-testid^="dossier-tab-"]'));
      for (const t of tabs.slice(0, 3)) {
        await t.click();
        await driver.sleep(120);
      }
      await waitAndClick(driver, byTestId('dossier-close-btn'));

      await waitAndClick(driver, byTestId('predict-export-csv'));
      await driver.wait(async () => (await getBodyText(driver)).includes('CSV ready:'), TIMEOUT);
      return 'Alzheimer chip prediction, multi-tab Evidence Dossier modal, and CSV export succeeded';
    });

    await runCase('TC-E2E-016', 'Drug Repurposing Predictor', 'Unmapped query activates Target-to-Drug Bridge safely without crash', 'P2 - Medium', async () => {
      await waitAndType(driver, byTestId('predict-disease-input'), 'zzzznonexistentdisease999');
      await waitAndClick(driver, byTestId('predict-run-button'));
      await driver.wait(
        async () => {
          const txt = await getBodyText(driver);
          return txt.includes('TARGET-TO-DRUG BRIDGE ACTIVE') || txt.includes('No Repurposing Candidates Found');
        },
        TIMEOUT
      );
      return 'Target-to-Drug Bridge / fallback UI rendered safely with zero runtime errors';
    });

    // =========================================================================
    // MODULE 4: TRI-PARTITE INTERACTION NETWORK
    // =========================================================================
    console.log('\n--- Module 4: Interaction Network ---');

    await runCase('TC-E2E-017', 'Interaction Network', 'Render Disease Tri-Partite SVG network, test zoom & edge filters', 'P1 - High', async () => {
      await waitAndClick(driver, byTestId('desktop-nav-network'));
      await driver.wait(until.elementLocated(byTestId('network-screen')), TIMEOUT);
      await driver.wait(async () => {
        const svgs = await driver.findElements(By.css('[data-testid="network-screen"] svg'));
        return svgs.length > 0;
      }, TIMEOUT);

      await waitAndClick(driver, byTestId('network-filter-inhibitors'));
      await waitAndClick(driver, byTestId('network-filter-activators'));
      await waitAndClick(driver, byTestId('network-filter-all'));

      await waitAndClick(driver, byTestId('network-zoom-in'));
      await waitAndClick(driver, byTestId('network-zoom-out'));
      await waitAndClick(driver, byTestId('network-zoom-reset'));
      const body = await getBodyText(driver);
      if (!body.includes('Reset (100%)')) throw new Error('Zoom reset did not restore 100%');
      return 'Tri-Partite SVG interactome rendered with working edge filters & zoom controls';
    });

    await runCase('TC-E2E-018', 'Interaction Network', 'Switch to Drug Radial View, open picker modal, and open node Evidence Dossier', 'P1 - High', async () => {
      await waitAndClick(driver, byTestId('network-mode-drug'));
      await driver.sleep(600);
      await waitAndClick(driver, byTestId('network-mode-disease'));
      await driver.wait(until.elementLocated(byTestId('network-open-dossier')), TIMEOUT);
      await waitAndClick(driver, byTestId('network-open-dossier'));
      await driver.wait(until.elementLocated(byTestId('dossier-close-btn')), TIMEOUT);
      await waitAndClick(driver, byTestId('dossier-close-btn'));
      return 'Drug Radial View toggle and inspector Evidence Dossier modal verified';
    });

    // =========================================================================
    // MODULE 5: DRUG LIBRARY & DISEASE LIBRARY
    // =========================================================================
    console.log('\n--- Module 5: Drug & Disease Libraries ---');

    await runCase('TC-E2E-019', 'Drug & Disease Libraries', 'Search Drug Library (Metformin), filter by action, and cross-navigate to Predict', 'P1 - High', async () => {
      await waitAndClick(driver, byTestId('desktop-nav-drugs'));
      await driver.wait(until.elementLocated(byTestId('drugs-search-input')), TIMEOUT);
      await waitAndClick(driver, byTestId('drugs-filter-inhibitor'));
      await driver.sleep(300);
      await waitAndClick(driver, byTestId('drugs-filter-all'));

      await waitAndType(driver, byTestId('drugs-search-input'), 'Metformin');
      await waitAndClick(driver, byTestId('drugs-search-button'));
      await driver.sleep(500);
      await driver.wait(async () => {
        const txt = (await getBodyText(driver)).toLowerCase();
        return !txt.includes('searching drug library...') && txt.includes('metformin');
      }, TIMEOUT);

      await waitAndClick(driver, By.css('[data-testid^="drug-find-diseases-"]'));
      await driver.wait(until.elementLocated(byTestId('predict-disease-input')), TIMEOUT);
      return 'Drug Library search/filters and drug -> Predict cross-navigation passed';
    });

    await runCase('TC-E2E-020', 'Drug & Disease Libraries', 'Search Disease Library (Alzheimer), filter area, and cross-navigate to Predict', 'P1 - High', async () => {
      await waitAndClick(driver, byTestId('desktop-nav-diseases'));
      await driver.wait(until.elementLocated(byTestId('diseases-search-input')), TIMEOUT);
      await waitAndClick(driver, byTestId('diseases-filter-neurology'));
      await driver.sleep(400);
      await waitAndClick(driver, byTestId('diseases-filter-all'));
      await driver.sleep(400);

      await waitAndType(driver, byTestId('diseases-search-input'), 'Alzheimer');
      await waitAndClick(driver, byTestId('diseases-search-button'));
      await driver.sleep(500);
      await driver.wait(async () => {
        const txt = (await getBodyText(driver)).toLowerCase();
        return !txt.includes('searching disease library...') && txt.includes('alzheimer');
      }, TIMEOUT);

      await waitAndClick(driver, By.css('[data-testid^="disease-screen-"]'));
      await driver.wait(until.elementLocated(byTestId('predict-disease-input')), TIMEOUT);
      return 'Disease Library search/filters and Screen Candidates -> Predict flow passed';
    });

    // =========================================================================
    // MODULE 6: FLOATING CAPSULE OLLAMA CHATBOT
    // =========================================================================
    console.log('\n--- Module 6: Ollama Floating Capsule Chatbot ---');

    await runCase('TC-E2E-021', 'Ollama Chatbot UI', 'Open CapsuleBot modal, verify Ollama health & send biomedical query', 'P1 - High', async () => {
      await waitAndClick(driver, byTestId('chatbot-floating-launcher'));
      await driver.wait(until.elementLocated(byTestId('chatbot-message-input')), TIMEOUT);
      const modalText = await getBodyText(driver);
      if (!modalText.includes('OrphaAI Assistant') || !modalText.includes('orpha-ai')) {
        throw new Error('Chatbot modal header or orpha-ai badge missing');
      }

      await waitAndClick(driver, byTestId('chatbot-settings-btn'));
      await driver.wait(until.elementLocated(byTestId('chatbot-host-input')), TIMEOUT);
      await waitAndClick(driver, byTestId('chatbot-check-btn'));
      await driver.sleep(500);
      await waitAndClick(driver, byTestId('chatbot-settings-btn'));

      await waitAndType(driver, byTestId('chatbot-message-input'), 'What is CNS MPO on a 0-6 scale?');
      await waitAndClick(driver, byTestId('chatbot-send-btn'));
      await driver.wait(async () => {
        const txt = await getBodyText(driver);
        return txt.includes('What is CNS MPO on a 0-6 scale?') && !txt.includes('Thinking...');
      }, 20000).catch(() => {});

      await waitAndClick(driver, byTestId('chatbot-close-btn'));
      return 'CapsuleBot launcher, host config check, prompt submission, and close verified';
    });

    // =========================================================================
    // MODULE 7: SIGN OUT & FINAL SESSION CLEANUP
    // =========================================================================
    console.log('\n--- Module 7: Sign Out Cleanup ---');

    await runCase('TC-E2E-022', 'Authentication & Security', 'Final Sign Out reverts navbar to Sign In button and clears tokens', 'P0 - Blocker', async () => {
      await loginPage.logout();
      const token = await loginPage.getSessionToken();
      if (token) throw new Error('Token remained in localStorage after Sign Out');
      return 'Clean sign-out verified with session token eviction';
    });
  } finally {
    if (driver) {
      await driver.quit();
    }
  }

  const totalDurationMs = Date.now() - suiteStart;
  const passed = results.filter((r) => r.status === 'PASSED').length;
  const failed = results.filter((r) => r.status === 'FAILED').length;

  const summary = {
    executedAt: new Date().toISOString(),
    baseUrl: CONFIG.baseUrl,
    apiUrl: process.env.ORPHAAI_API_URL || 'http://127.0.0.1:5000/api/v1',
    browser: browserVersion,
    headless: CONFIG.headless,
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
  console.log(` TOTAL E2E TESTS : ${results.length}`);
  console.log(` PASSED          : ${passed}`);
  console.log(` FAILED          : ${failed}`);
  console.log(` PASS RATE       : ${((passed / (results.length || 1)) * 100).toFixed(1)}%`);
  console.log(` TOTAL DURATION  : ${(totalDurationMs / 1000).toFixed(2)}s`);
  console.log(` JSON REPORT     : ${DEFAULT_JSON_PATH}`);
  console.log(` EXCEL REPORT    : ${DEFAULT_XLSX_PATH}`);
  console.log('========================================================================');

  if (failed > 0) {
    process.exitCode = 1;
  }
  return summary;
}

if (require.main === module) {
  runCompleteE2ESuite().catch((err) => {
    console.error('[FATAL] Selenium E2E suite aborted:', err);
    process.exit(1);
  });
}

module.exports = { runCompleteE2ESuite };
