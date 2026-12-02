/**
 * ============================================================================
 * ORPHAAI RESEARCH PORTAL - SELENIUM LOGIN & AUTH PAGE OBJECT / SUITE
 * File: selenium-tests/tests/login-tests.js
 * Target: Expo Web App (http://localhost:8081)
 * ============================================================================
 */

const { Builder, By, Key, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

const CONFIG = {
  baseUrl: process.env.ORPHAAI_BASE_URL || 'http://localhost:8081',
  timeout: 15000,
  headless: process.env.HEADLESS !== 'false',
  credentials: {
    valid: {
      email: 'demo@orphaai.com',
      password: 'Demo1234',
      displayName: 'Dr. Demo Researcher',
    },
    invalid: {
      unregisteredEmail: 'nonexistent.user@orphaai.org',
      wrongPassword: 'WrongPassword999!',
      malformedEmail: 'invalid-email-format',
      weakPassword: '123',
    },
    registration: {
      fullName: 'Dr. Jane Watson',
      institution: 'Biomedical Genomics Institute',
      email: `researcher.${Date.now()}@institute.edu`,
      strongPassword: 'OrphaSecure2026!',
    },
  },
};

class LoginPage {
  constructor(driver) {
    this.driver = driver;
  }

  locators = {
    navSignInBtn: By.css('[data-testid="header-signin-btn"]'),
    userProfileBadge: By.css('[data-testid="header-profile-btn"]'),
    signOutBtn: By.css('[data-testid="header-signout-btn"]'),
    brandHome: By.css('[data-testid="header-brand-home"]'),

    portalTitle: By.xpath("//*[contains(text(), 'OrphaAI Research Portal')]"),
    portalSubtitle: By.xpath("//*[contains(text(), 'Access secured biomedical platform')]"),
    tabSignIn: By.css('[data-testid="auth-tab-login"]'),
    tabRegister: By.css('[data-testid="auth-tab-register"]'),

    fullNameInput: By.css('[data-testid="auth-fullname-input"]'),
    institutionInput: By.css('[data-testid="auth-institution-input"]'),
    emailInput: By.css('[data-testid="auth-email-input"]'),
    passwordInput: By.css('[data-testid="auth-password-input"]'),

    submitBtn: By.css('[data-testid="auth-submit-button"]'),
    errorMessage: By.css('[data-testid="auth-error-text"]'),
    googleSignInBtn: By.css('[data-testid="google-signin-button"]'),
    apiConfigToggle: By.css('[data-testid="auth-api-config-toggle"]'),
    apiUrlInput: By.css('[data-testid="auth-api-url-input"]'),
    demoAccountBox: By.xpath("//*[contains(text(), 'demo@orphaai.com')]"),
  };

  async findVisible(locator, timeout = CONFIG.timeout) {
    return await this.driver.wait(async () => {
      const els = await this.driver.findElements(locator);
      for (const el of els) {
        try {
          if ((await el.isDisplayed()) && (await el.isEnabled())) {
            return el;
          }
        } catch {
          // Ignore stale element during transition
        }
      }
      return null;
    }, timeout, `Timed out waiting for visible element: ${locator}`);
  }

  async safeClick(locator) {
    const el = await this.findVisible(locator, CONFIG.timeout);
    await this.driver.executeScript('arguments[0].scrollIntoView({block:"center"});', el);
    await this.driver.sleep(150);
    await el.click();
    return el;
  }

  async safeType(locator, text) {
    const el = await this.findVisible(locator, CONFIG.timeout);
    await this.driver.executeScript('arguments[0].scrollIntoView({block:"center"});', el);
    await this.driver.sleep(100);
    await el.click();
    await el.sendKeys(Key.CONTROL, 'a');
    await el.sendKeys(Key.BACK_SPACE);
    if (text) {
      await el.sendKeys(text);
    }
    return el;
  }

  async navigate() {
    await this.driver.get(CONFIG.baseUrl);
    await this.driver.wait(until.elementLocated(this.locators.brandHome), CONFIG.timeout);
    const portals = await this.driver.findElements(this.locators.portalTitle);
    if (portals.length === 0) {
      await this.safeClick(this.locators.navSignInBtn);
      await this.driver.wait(until.elementLocated(this.locators.portalTitle), CONFIG.timeout);
    }
  }

  async selectTab(tabName) {
    const locator =
      tabName.toLowerCase() === 'register' ? this.locators.tabRegister : this.locators.tabSignIn;
    await this.safeClick(locator);
    await this.driver.sleep(200);
  }

  async fillEmail(email) {
    await this.safeType(this.locators.emailInput, email);
  }

  async fillPassword(password) {
    await this.safeType(this.locators.passwordInput, password);
  }

  async fillFullName(name) {
    await this.safeType(this.locators.fullNameInput, name);
  }

  async fillInstitution(inst) {
    await this.safeType(this.locators.institutionInput, inst);
  }

  async clickSubmit() {
    await this.safeClick(this.locators.submitBtn);
  }

  async submitWithEnter() {
    const pass = await this.driver.wait(
      until.elementLocated(this.locators.passwordInput),
      CONFIG.timeout
    );
    await pass.sendKeys(Key.RETURN);
  }

  async getErrorMessage() {
    const errorEl = await this.driver.wait(until.elementLocated(this.locators.errorMessage), 8000);
    return await errorEl.getText();
  }

  async isUserAuthenticated() {
    try {
      await this.findVisible(this.locators.userProfileBadge, 12000);
      return true;
    } catch {
      return false;
    }
  }

  async getSessionToken() {
    return await this.driver.executeScript(
      "return localStorage.getItem('orphaai_access_token') || localStorage.getItem('orphaai_token') || '';"
    );
  }

  async clearSession() {
    await this.driver.executeScript(`
      localStorage.removeItem('orphaai_access_token');
      localStorage.removeItem('orphaai_refresh_token');
      localStorage.removeItem('orphaai_token');
      localStorage.removeItem('orphaai_user');
      sessionStorage.clear();
    `);
    await this.driver.navigate().refresh();
    await this.driver.wait(until.elementLocated(this.locators.brandHome), CONFIG.timeout);
  }

  async logout() {
    await this.safeClick(this.locators.userProfileBadge);
    await this.driver.sleep(350);
    await this.safeClick(this.locators.signOutBtn);
    await this.driver.wait(until.elementLocated(this.locators.navSignInBtn), CONFIG.timeout);
    await this.driver.sleep(250);
  }
}

async function runSeleniumTests() {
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

  let driver;
  const results = [];
  const record = (id, category, name, status, durationMs, errorMsg = '') => {
    results.push({ id, category, name, status, durationMs, errorMsg });
    console.log(`[${status === 'PASSED' ? 'PASS' : 'FAIL'}] ${id}: ${name} (${durationMs}ms)${errorMsg ? ' -> ' + errorMsg : ''}`);
  };

  try {
    driver = await new Builder().forBrowser('chrome').setChromeOptions(chromeOptions).build();
    const loginPage = new LoginPage(driver);

    let start = Date.now();
    try {
      await driver.get(CONFIG.baseUrl);
      await loginPage.clearSession();
      await loginPage.navigate();
      const title = await driver.findElement(loginPage.locators.portalTitle).getText();
      if (!title.includes('OrphaAI Research Portal')) throw new Error(title);
      record('TC-LOGIN-001', 'Authentication & Security', 'Render OrphaAI Research Portal', 'PASSED', Date.now() - start);
    } catch (e) {
      record('TC-LOGIN-001', 'Authentication & Security', 'Render OrphaAI Research Portal', 'FAILED', Date.now() - start, e.message);
    }

    start = Date.now();
    try {
      await loginPage.fillEmail('invalid-email');
      await loginPage.fillPassword('Pass123!');
      await loginPage.clickSubmit();
      const err = await loginPage.getErrorMessage();
      if (!err.includes('valid email')) throw new Error(err);
      record('TC-LOGIN-002', 'Authentication & Security', 'Reject malformed email client-side', 'PASSED', Date.now() - start);
    } catch (e) {
      record('TC-LOGIN-002', 'Authentication & Security', 'Reject malformed email client-side', 'FAILED', Date.now() - start, e.message);
    }

    start = Date.now();
    try {
      await loginPage.fillEmail(CONFIG.credentials.valid.email);
      await loginPage.fillPassword(CONFIG.credentials.valid.password);
      await loginPage.clickSubmit();
      const ok = await loginPage.isUserAuthenticated();
      const tok = await loginPage.getSessionToken();
      if (!ok || !tok) throw new Error('Session not established');
      record('TC-LOGIN-003', 'Authentication & Security', 'Sign in with demo credentials & issue JWT', 'PASSED', Date.now() - start);
    } catch (e) {
      record('TC-LOGIN-003', 'Authentication & Security', 'Sign in with demo credentials & issue JWT', 'FAILED', Date.now() - start, e.message);
    }

    start = Date.now();
    try {
      await loginPage.logout();
      const tok = await loginPage.getSessionToken();
      if (tok) throw new Error('Token left after sign out');
      record('TC-LOGIN-004', 'Authentication & Security', 'Sign out cleanly clears session storage', 'PASSED', Date.now() - start);
    } catch (e) {
      record('TC-LOGIN-004', 'Authentication & Security', 'Sign out cleanly clears session storage', 'FAILED', Date.now() - start, e.message);
    }
  } finally {
    if (driver) await driver.quit();
  }

  return results;
}

if (require.main === module) {
  runSeleniumTests()
    .then((res) => {
      const failed = res.filter((r) => r.status === 'FAILED').length;
      process.exit(failed > 0 ? 1 : 0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = { LoginPage, CONFIG, runSeleniumTests };
