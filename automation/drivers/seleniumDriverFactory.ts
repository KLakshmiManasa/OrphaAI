import { Builder, logging, WebDriver } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome';
import { SELENIUM_CONFIG } from '../config/selenium.config';
import { Logger } from '../utils/logger';

export interface SeleniumSessionOptions {
  headless?: boolean;
  windowSize?: string;
}

export class SeleniumDriverFactory {
  static async createDriver(
    logger: Logger,
    opts: SeleniumSessionOptions = {}
  ): Promise<WebDriver> {
    const headless = opts.headless ?? SELENIUM_CONFIG.headless;
    const windowSize = opts.windowSize || '1440,900';

    const options = new chrome.Options();
    if (headless) {
      options.addArguments('--headless=new');
    }
    options.addArguments(
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      `--window-size=${windowSize}`,
      '--disable-extensions',
      '--disable-background-networking'
    );

    const prefs = new logging.Preferences();
    prefs.setLevel(logging.Type.BROWSER, logging.Level.ALL);
    options.setLoggingPrefs(prefs);

    logger.info('Launching Selenium ChromeDriver session', {
      headless,
      windowSize,
      targetUrl: SELENIUM_CONFIG.baseUrl,
    });

    const driver = await new Builder()
      .forBrowser('chrome')
      .setChromeOptions(options)
      .build();

    await driver.manage().setTimeouts({
      implicit: 0,
      pageLoad: 30000,
      script: 20000,
    });

    return driver;
  }

  static async readBrowserConsoleLogs(driver: WebDriver): Promise<string[]> {
    try {
      const entries = await driver.manage().logs().get(logging.Type.BROWSER);
      return entries.map((e) => `[${e.level.name}] ${new Date(e.timestamp).toISOString()} ${e.message}`);
    } catch {
      return [];
    }
  }

  static async quitDriver(driver: WebDriver | undefined, logger: Logger): Promise<void> {
    if (!driver) return;
    try {
      await driver.quit();
      logger.info('Closed ChromeDriver session cleanly');
    } catch (err) {
      logger.warn('Failed quitting ChromeDriver cleanly', {
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }
}
