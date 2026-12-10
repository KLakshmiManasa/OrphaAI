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

  async waitForTestId(id: string, timeout = APPIUM_CONFIG.defaultTimeoutMs) {
    const el = await this.byTestId(id);
    await el.waitForDisplayed({ timeout });
    return el;
  }

  async waitForText(snippet: string, timeout = APPIUM_CONFIG.defaultTimeoutMs) {
    const el = await this.byTextContains(snippet);
    await el.waitForDisplayed({ timeout });
    return el;
  }

  async waitForTextCaseInsensitive(snippet: string, timeout = APPIUM_CONFIG.defaultTimeoutMs) {
    const clean = snippet.replace(/[^a-zA-Z0-9 _-]/g, '').trim();
    if (!clean) {
      return this.waitForText(snippet, timeout);
    }
    const el = await this.driver.$(`android=new UiSelector().textMatches("(?is).*${clean}.*")`);
    await el.waitForDisplayed({ timeout });
    return el;
  }

  async isTestIdVisible(id: string, timeout = APPIUM_CONFIG.shortTimeoutMs): Promise<boolean> {
    try {
      const el = await this.byTestId(id);
      if (timeout <= 0) {
        return await el.isDisplayed().catch(() => false);
      }
      await el.waitForDisplayed({ timeout });
      return true;
    } catch {
      return false;
    }
  }

  async tapTestIdPrefix(prefix: string, timeout = APPIUM_CONFIG.defaultTimeoutMs): Promise<void> {
    try {
      const el = await this.byTestIdPrefix(prefix);
      await el.waitForDisplayed({ timeout: Math.min(timeout, 4500) });
      await el.click();
    } catch {
      const scrolled = await this.driver.$(
        `android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().resourceIdMatches("(.*:id/)?${prefix}.*"))`
      );
      await scrolled.waitForDisplayed({ timeout });
      await scrolled.click();
    }
  }

  private async scrollToTopSafe(): Promise<void> {
    try {
      const topScroll = await this.driver.$(
        'android=new UiScrollable(new UiSelector().scrollable(true)).scrollToBeginning(4)'
      );
      await topScroll.isExisting().catch(() => false);
    } catch {
      // Non-fatal when container is not scrollable or already at top
    }
  }

  async tapTestId(id: string, timeout = APPIUM_CONFIG.defaultTimeoutMs): Promise<void> {
    try {
      const el = await this.waitForTestId(id, Math.min(timeout, 4500));
      await el.click();
    } catch {
      try {
        const scrolled = await this.driver.$(
          `android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().resourceIdMatches("(.*:id/)?${id}$"))`
        );
        await scrolled.waitForDisplayed({ timeout: Math.min(timeout, 5000) });
        await scrolled.click();
      } catch {
        await this.scrollToTopSafe();
        const el = await this.waitForTestId(id, timeout);
        await el.click();
      }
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
