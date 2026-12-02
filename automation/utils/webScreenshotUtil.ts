import fs from 'fs';
import path from 'path';
import { WebDriver } from 'selenium-webdriver';
import { SELENIUM_CONFIG } from '../config/selenium.config';
import { SeleniumDriverFactory } from '../drivers/seleniumDriverFactory';

function cleanId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, '_');
}

export class WebScreenshotUtil {
  static ensureDirectories(): void {
    fs.mkdirSync(SELENIUM_CONFIG.paths.screenshotsDir, { recursive: true });
    fs.mkdirSync(SELENIUM_CONFIG.paths.localScreenshotsDir, { recursive: true });
    fs.mkdirSync(SELENIUM_CONFIG.paths.logsDir, { recursive: true });
  }

  static async captureFailureEvidence(
    driver: WebDriver,
    testCaseId: string
  ): Promise<{ screenshotPath?: string; browserLogPath?: string }> {
    this.ensureDirectories();
    const safe = cleanId(testCaseId);
    const stamp = Date.now();
    const out: { screenshotPath?: string; browserLogPath?: string } = {};

    try {
      const b64 = await driver.takeScreenshot();
      const target = path.join(SELENIUM_CONFIG.paths.screenshotsDir, `${safe}_${stamp}.png`);
      const mirror = path.join(SELENIUM_CONFIG.paths.localScreenshotsDir, `${safe}_${stamp}.png`);
      fs.writeFileSync(target, b64, 'base64');
      fs.writeFileSync(mirror, b64, 'base64');
      out.screenshotPath = target;
    } catch {
      // Browser window may have navigated away or crashed
    }

    try {
      const logs = await SeleniumDriverFactory.readBrowserConsoleLogs(driver);
      if (logs.length > 0) {
        const logPath = path.join(SELENIUM_CONFIG.paths.logsDir, `console_${safe}_${stamp}.log`);
        fs.writeFileSync(logPath, logs.join('\n'), 'utf8');
        out.browserLogPath = logPath;
      }
    } catch {
      // Ignore logging errors
    }

    return out;
  }

  static async captureMilestone(driver: WebDriver, label: string): Promise<string | undefined> {
    this.ensureDirectories();
    try {
      const b64 = await driver.takeScreenshot();
      const target = path.join(SELENIUM_CONFIG.paths.screenshotsDir, `web_${cleanId(label)}.png`);
      fs.writeFileSync(target, b64, 'base64');
      return target;
    } catch {
      return undefined;
    }
  }
}
