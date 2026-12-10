import { APPIUM_CONFIG } from '../config/appium.config';
import { AppDriver } from '../drivers/driverFactory';
import selectors from '../resources/selectors.json';

export class BasePage {
  protected readonly driver: AppDriver;
  protected readonly selectors = selectors;

  constructor(driver: AppDriver) {
    this.driver = driver;
  }

  byTestId(id: string) {
    return this.driver.$(`android=new UiSelector().resourceIdMatches("(.*:id/)?${id}$")`);
  }

  byTestIdPrefix(prefix: string) {
    return this.driver.$(`android=new UiSelector().resourceIdMatches("(.*:id/)?${prefix}.*")`);
  }

  byTextContains(snippet: string) {
    const safe = snippet.replace(/"/g, '\\"');
    return this.driver.$(`android=new UiSelector().textContains("${safe}")`);
  }

  private async findFirstDisplayedNow(selector: string) {
    try {
      const els = await this.driver.$$(selector);
      for (const el of els) {
        if (await el.isDisplayed().catch(() => false)) {
          return el;
        }
      }
    } catch {
      // Ignore transient stale element errors while React Native renders
    }
    return undefined;
  }

  private async waitFirstDisplayed(
    selector: string,
    timeout = APPIUM_CONFIG.defaultTimeoutMs
  ) {
    let found = await this.findFirstDisplayedNow(selector);
    if (found) return found;

    await this.driver.waitUntil(
      async () => {
        found = await this.findFirstDisplayedNow(selector);
        return Boolean(found);
      },
      {
        timeout,
        interval: 250,
        timeoutMsg: `element ("${selector}") still not displayed after ${timeout}ms`,
      }
    );
    return found!;
  }

  private async scrollIntoViewSafe(uiSelectorExpr: string): Promise<void> {
    try {
      await this.driver.$$(
        `android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(${uiSelectorExpr})`
      );
    } catch {
      // Ignore if screen is not scrollable or target wasn't found during forward scroll
    }
  }

  async waitForTestId(id: string, timeout = APPIUM_CONFIG.defaultTimeoutMs) {
    return this.waitFirstDisplayed(
      `android=new UiSelector().resourceIdMatches("(.*:id/)?${id}$")`,
      timeout
    );
  }

  async waitForText(snippet: string, timeout = APPIUM_CONFIG.defaultTimeoutMs) {
    const safe = snippet.replace(/"/g, '\\"');
    const selector = `android=new UiSelector().textContains("${safe}")`;
    const initialTimeout = Math.min(timeout, 6500);
    try {
      return await this.waitFirstDisplayed(selector, initialTimeout);
    } catch {
      await this.scrollIntoViewSafe(`new UiSelector().textContains("${safe}")`);
      return this.waitFirstDisplayed(selector, Math.max(timeout - initialTimeout, 4000));
    }
  }

  async waitForTextCaseInsensitive(snippet: string, timeout = APPIUM_CONFIG.defaultTimeoutMs) {
    const clean = snippet.replace(/[^a-zA-Z0-9 _-]/g, '').trim();
    if (!clean) {
      return this.waitForText(snippet, timeout);
    }
    const selector = `android=new UiSelector().textMatches("(?is).*${clean}.*")`;
    const initialTimeout = Math.min(timeout, 6500);
    try {
      return await this.waitFirstDisplayed(selector, initialTimeout);
    } catch {
      await this.scrollIntoViewSafe(`new UiSelector().textMatches("(?is).*${clean}.*")`);
      return this.waitFirstDisplayed(selector, Math.max(timeout - initialTimeout, 4000));
    }
  }

  async isTestIdVisible(id: string, timeout = APPIUM_CONFIG.shortTimeoutMs): Promise<boolean> {
    const selector = `android=new UiSelector().resourceIdMatches("(.*:id/)?${id}$")`;
    if (timeout <= 0) {
      return Boolean(await this.findFirstDisplayedNow(selector));
    }
    try {
      await this.waitFirstDisplayed(selector, timeout);
      return true;
    } catch {
      return false;
    }
  }

  async tapTestIdPrefix(prefix: string, timeout = APPIUM_CONFIG.defaultTimeoutMs): Promise<void> {
    const selector = `android=new UiSelector().resourceIdMatches("(.*:id/)?${prefix}.*")`;
    try {
      const el = await this.waitFirstDisplayed(selector, Math.min(timeout, 4500));
      await el.click();
    } catch {
      await this.scrollIntoViewSafe(`new UiSelector().resourceIdMatches("(.*:id/)?${prefix}.*")`);
      const el = await this.waitFirstDisplayed(selector, timeout);
      await el.click();
    }
  }

  async scrollToTopSafe(): Promise<void> {
    try {
      await this.driver.$$(
        'android=new UiScrollable(new UiSelector().scrollable(true)).scrollToBeginning(4)'
      );
    } catch {
      // Non-fatal when container is not scrollable or already at top
    }
  }

  async tapTestId(id: string, timeout = APPIUM_CONFIG.defaultTimeoutMs): Promise<void> {
    const selector = `android=new UiSelector().resourceIdMatches("(.*:id/)?${id}$")`;
    try {
      const el = await this.waitFirstDisplayed(selector, Math.min(timeout, 4500));
      await el.click();
    } catch {
      await this.scrollIntoViewSafe(`new UiSelector().resourceIdMatches("(.*:id/)?${id}$")`);
      const foundDown = await this.findFirstDisplayedNow(selector);
      if (foundDown) {
        await foundDown.click();
        return;
      }
      await this.scrollToTopSafe();
      const el = await this.waitFirstDisplayed(selector, timeout);
      await el.click();
    }
  }

  async typeTestId(id: string, value: string, timeout = APPIUM_CONFIG.defaultTimeoutMs): Promise<void> {
    let el;
    try {
      el = await this.waitForTestId(id, Math.min(timeout, 4500));
    } catch {
      await this.scrollToTopSafe();
      el = await this.waitForTestId(id, timeout);
    }
    await el.click();
    await el.clearValue().catch(() => {});
    if (value.length > 0) {
      await el.setValue(value);
    }
    if (process.env.SKIP_HIDE_KEYBOARD !== 'true') {
      await this.driver.hideKeyboard().catch(() => {});
    }
  }

  async getTextByTestId(id: string, timeout = APPIUM_CONFIG.defaultTimeoutMs): Promise<string> {
    const el = await this.waitForTestId(id, timeout);
    return el.getText();
  }

  async getVisibleScreenText(): Promise<string> {
    const nodes = await this.driver.$$('android.widget.TextView');
    const chunks: string[] = [];
    for (const node of nodes) {
      try {
        const txt = await node.getText();
        if (txt) chunks.push(txt);
      } catch {
        // Ignore recycled off-screen TextViews
      }
    }
    return chunks.join('\n');
  }

  async getWindowSize(): Promise<{ width: number; height: number }> {
    const rect = await this.driver.getWindowRect();
    return { width: rect.width, height: rect.height };
  }

  async getElementBounds(id: string): Promise<{ x: number; y: number; width: number; height: number }> {
    const el = await this.waitForTestId(id);
    const loc = await el.getLocation();
    const size = await el.getSize();
    return { x: loc.x, y: loc.y, width: size.width, height: size.height };
  }

  async getAttributeByTestId(id: string, attr: string): Promise<string | null> {
    const el = await this.waitForTestId(id);
    return el.getAttribute(attr);
  }

  async ensureOnMainTabs(): Promise<void> {
    if (await this.isTestIdVisible(this.selectors.tabs.home, 0)) return;
    if (await this.isTestIdVisible(this.selectors.chatbot.closeBtn, 0)) {
      await this.tapTestId(this.selectors.chatbot.closeBtn).catch(() => {});
    }
    if (await this.isTestIdVisible(this.selectors.dossier.closeBtn, 0)) {
      await this.tapTestId(this.selectors.dossier.closeBtn).catch(() => {});
    }
    if (!(await this.isTestIdVisible(this.selectors.tabs.home, 0))) {
      await this.driver.pressKeyCode(4).catch(() => {});
      await this.waitForTestId(this.selectors.tabs.home, 5000).catch(() => {});
    }
  }

  async navigateTab(tabKey: keyof typeof selectors.tabs): Promise<void> {
    await this.ensureOnMainTabs();
    await this.tapTestId(this.selectors.tabs[tabKey]);
  }
}
