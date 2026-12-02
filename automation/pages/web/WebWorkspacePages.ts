import { WebDriver } from 'selenium-webdriver';
import { WebBasePage } from './WebBasePage';
import { WebHomePage } from './WebHomePage';

export class WebPredictPage extends WebBasePage {
  private readonly home: WebHomePage;

  constructor(driver: WebDriver) {
    super(driver);
    this.home = new WebHomePage(driver);
  }

  async open(): Promise<void> {
    await this.home.navigateDesktopNav('predict');
  }

  async runPrediction(disease: string): Promise<void> {
    await this.open();
    await this.typeTestId('predict-disease-input', disease);
    await this.clickTestId('predict-run-button');
    await this.waitVisibleText('Prediction Results for', 25000);
  }

  async selectFilter(filterKey: 'all' | 'inhibitors' | 'agonists'): Promise<void> {
    await this.clickTestId(`predict-filter-${filterKey}`);
  }

  async openFirstDossier(): Promise<void> {
    const btn = await this.findVisible(this.byTestIdPrefix('candidate-dossier-'));
    await btn.click();
    await this.waitVisibleByTestId('dossier-close-btn');
  }

  async closeDossier(): Promise<void> {
    await this.clickTestId('dossier-close-btn');
  }
}

export class WebNetworkPage extends WebBasePage {
  private readonly home: WebHomePage;

  constructor(driver: WebDriver) {
    super(driver);
    this.home = new WebHomePage(driver);
  }

  async open(): Promise<void> {
    await this.home.navigateDesktopNav('network');
    await this.waitVisibleByTestId('network-screen');
  }
}

export class WebLibrariesPage extends WebBasePage {
  private readonly home: WebHomePage;

  constructor(driver: WebDriver) {
    super(driver);
    this.home = new WebHomePage(driver);
  }

  async searchDrug(query: string): Promise<void> {
    await this.home.navigateDesktopNav('drugs');
    await this.typeTestId('drugs-search-input', query);
    await this.clickTestId('drugs-search-button');
  }

  async searchDisease(query: string): Promise<void> {
    await this.home.navigateDesktopNav('diseases');
    await this.typeTestId('diseases-search-input', query);
    await this.clickTestId('diseases-search-button');
  }
}

export class WebChatbotPage extends WebBasePage {
  constructor(driver: WebDriver) {
    super(driver);
  }

  async open(): Promise<void> {
    if (await this.isVisibleByTestId('chatbot-message-input', 1000)) return;
    await this.clickTestId('chatbot-floating-launcher');
    await this.waitVisibleByTestId('chatbot-message-input');
  }

  async close(): Promise<void> {
    if (await this.isVisibleByTestId('chatbot-close-btn', 1200)) {
      await this.clickTestId('chatbot-close-btn');
    }
  }
}
