/**
 * ============================================================================
 * ORPHAAI ANDROID MOBILE - APPIUM / WEBDRIVERIO PAGE OBJECT HELPERS
 * File: appium-tests/helpers/mobilePage.js
 * Resolves React Native Android testID -> resource-id selectors cleanly.
 * ============================================================================
 */

const DEFAULT_TIMEOUT = Number(process.env.APPIUM_TIMEOUT || 15000);

class MobilePage {
  constructor(driver) {
    this.driver = driver;
  }

  /**
   * Matches React Native `testID="<id>"` mapped on Android to either exact
   * resource-id `<id>` or `<package>:id/<id>`.
   */
  byTestId(id) {
    return $(`android=new UiSelector().resourceIdMatches("(.*:id/)?${id}$")`);
  }

  byTextContains(snippet) {
    return $(`android=new UiSelector().textContains("${snippet}")`);
  }

  byTextPrefix(prefix) {
    return $(`android=new UiSelector().textStartsWith("${prefix}")`);
  }

  async waitForTestId(id, timeout = DEFAULT_TIMEOUT) {
    const el = await this.byTestId(id);
    await el.waitForDisplayed({ timeout });
    return el;
  }

  async waitForText(snippet, timeout = DEFAULT_TIMEOUT) {
    const el = await this.byTextContains(snippet);
    await el.waitForDisplayed({ timeout });
    return el;
  }

  async tapTestId(id, timeout = DEFAULT_TIMEOUT) {
    try {
      const el = await this.waitForTestId(id, Math.min(timeout, 5000));
      await el.click();
      return el;
    } catch {
      const scrolled = await $(
        `android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().resourceIdMatches("(.*:id/)?${id}$"))`
      );
      await scrolled.waitForDisplayed({ timeout });
      await scrolled.click();
      return scrolled;
    }
  }

  async typeTestId(id, text, timeout = DEFAULT_TIMEOUT) {
    const el = await this.waitForTestId(id, timeout);
    await el.click();
    await el.clearValue().catch(() => {});
    if (text) {
      await el.setValue(text);
    }
    await this.driver.hideKeyboard().catch(() => {});
    return el;
  }

  async getVisibleScreenText() {
    const nodes = await $$('android.widget.TextView');
    const chunks = [];
    for (const node of nodes) {
      try {
        const txt = await node.getText();
        if (txt) chunks.push(txt);
      } catch {
        // Ignore recycled off-screen views
      }
    }
    return chunks.join('\n');
  }
}

module.exports = { MobilePage, DEFAULT_TIMEOUT };
