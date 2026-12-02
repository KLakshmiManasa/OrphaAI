import { WebDriver } from 'selenium-webdriver';
import { WebBasePage } from './WebBasePage';

export class WebLoginPage extends WebBasePage {
  constructor(driver: WebDriver) {
    super(driver);
  }

  async openLoginView(): Promise<void> {
    if (await this.isVisibleByTestId('auth-email-input', 1200)) return;
    if (await this.isVisibleByTestId('header-signin-btn', 1800)) {
      await this.clickTestId('header-signin-btn');
    } else if (await this.isVisibleByTestId('authgate-signin-button', 1800)) {
      await this.clickTestId('authgate-signin-button');
    } else {
      await this.openBaseUrl();
      await this.clickTestId('header-signin-btn');
    }
    await this.waitVisibleByTestId('auth-email-input');
  }

  async login(email: string, password: string): Promise<void> {
    await this.openLoginView();
    await this.clickTestId('auth-tab-login');
    await this.typeTestId('auth-email-input', email);
    await this.typeTestId('auth-password-input', password);
    await this.clickTestId('auth-submit-button');
  }

  async register(
    fullName: string,
    institution: string,
    email: string,
    password: string
  ): Promise<void> {
    await this.openLoginView();
    await this.clickTestId('auth-tab-register');
    await this.typeTestId('auth-fullname-input', fullName);
    await this.typeTestId('auth-institution-input', institution);
    await this.typeTestId('auth-email-input', email);
    await this.typeTestId('auth-password-input', password);
    await this.clickTestId('auth-submit-button');
  }

  async getErrorText(): Promise<string> {
    const el = await this.waitVisibleByTestId('auth-error-text');
    return el.getText();
  }

  async configureCustomApiUrl(apiUrl: string): Promise<void> {
    await this.openLoginView();
    if (!(await this.isVisibleByTestId('auth-api-url-input', 1000))) {
      await this.clickTestId('auth-api-config-toggle');
    }
    await this.typeTestId('auth-api-url-input', apiUrl);
  }
}
