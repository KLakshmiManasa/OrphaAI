import { By, Key, WebDriver, WebElement } from 'selenium-webdriver';
import { SELENIUM_CONFIG } from '../../config/selenium.config';

export class WebBasePage {
  protected readonly driver: WebDriver;

  constructor(driver: WebDriver) {
    this.driver = driver;
  }

  get baseUrl(): string {
    return SELENIUM_CONFIG.baseUrl;
  }

  byTestId(id: string): By {
    return By.css(`[data-testid="${id}"]`);
  }

  byTestIdPrefix(prefix: string): By {
    return By.css(`[data-testid^="${prefix}"]`);
  }

  byTextContains(snippet: string): By {
    const safe = snippet.replace(/'/g, "', \"'\", '");
    const expr = snippet.includes("'")
      ? `//*[contains(text(), concat('${safe}'))]`
      : `//*[contains(text(), '${snippet}')]`;
    return By.xpath(expr);
  }

  async openBaseUrl(): Promise<void> {
    await this.driver.get(this.baseUrl);
    await this.waitVisibleByTestId('header-brand-home', SELENIUM_CONFIG.explicitWaitMs);
  }

  async openRoute(routeFragment = ''): Promise<void> {
    const clean = routeFragment.replace(/^\/+/, '');
    const target = clean ? new URL(clean, this.baseUrl).toString() : this.baseUrl;
    await this.driver.get(target);
  }

  async findVisible(locator: By, timeoutMs = SELENIUM_CONFIG.explicitWaitMs): Promise<WebElement> {
    const found = await this.driver.wait<WebElement | false>(async () => {
      const els = await this.driver.findElements(locator);
      for (const el of els) {
        try {
          if ((await el.isDisplayed()) && (await el.isEnabled())) {
            return el;
          }
        } catch {
          // Ignore stale elements during React re-render
        }
      }
      return false;
    }, timeoutMs, `Timed out waiting for visible element: ${locator.toString()}`);
    if (!found) {
      throw new Error(`Element not found/visible: ${locator.toString()}`);
    }
    return found;
  }

  async waitVisibleByTestId(
    testId: string,
    timeoutMs = SELENIUM_CONFIG.explicitWaitMs
  ): Promise<WebElement> {
    return this.findVisible(this.byTestId(testId), timeoutMs);
  }

  async waitVisibleText(
    snippet: string,
    timeoutMs = SELENIUM_CONFIG.explicitWaitMs
  ): Promise<WebElement> {
    return this.findVisible(this.byTextContains(snippet), timeoutMs);
  }

  async isVisibleByTestId(testId: string, timeoutMs = SELENIUM_CONFIG.shortWaitMs): Promise<boolean> {
    try {
      await this.waitVisibleByTestId(testId, timeoutMs);
      return true;
    } catch {
      return false;
    }
  }

  async clickTestId(testId: string, timeoutMs = SELENIUM_CONFIG.explicitWaitMs): Promise<void> {
    const el = await this.waitVisibleByTestId(testId, timeoutMs);
    await this.driver.executeScript('arguments[0].scrollIntoView({block:"center"});', el);
    await this.driver.sleep(80);
    await el.click();
  }

  async typeTestId(
    testId: string,
    value: string,
    timeoutMs = SELENIUM_CONFIG.explicitWaitMs
  ): Promise<void> {
    const el = await this.waitVisibleByTestId(testId, timeoutMs);
    await this.driver.executeScript('arguments[0].scrollIntoView({block:"center"});', el);
    await el.click();
    await el.sendKeys(Key.CONTROL, 'a');
    await el.sendKeys(Key.BACK_SPACE);
    if (value.length > 0) {
      await el.sendKeys(value);
    }
  }

  async getBodyText(): Promise<string> {
    return this.driver.executeScript('return document.body ? document.body.innerText : "";');
  }

  async setViewport(width: number, height: number): Promise<void> {
    await this.driver.manage().window().setRect({ width, height, x: 0, y: 0 });
    await this.driver.sleep(250);
  }

  async getViewportMetrics(): Promise<{ innerWidth: number; scrollWidth: number; innerHeight: number }> {
    return this.driver.executeScript(
      'return { innerWidth: window.innerWidth, scrollWidth: document.documentElement.scrollWidth, innerHeight: window.innerHeight };'
    );
  }
}
