import { AppDriver } from '../drivers/driverFactory';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  constructor(driver: AppDriver) {
    super(driver);
  }

  async openFromHeaderIfNeeded(): Promise<void> {
    if (await this.isTestIdVisible(this.selectors.auth.emailInput, 1500)) return;
    if (await this.isTestIdVisible(this.selectors.header.signInBtn, 2000)) {
      await this.tapTestId(this.selectors.header.signInBtn);
    } else if (await this.isTestIdVisible(this.selectors.auth.authGateSignInBtn, 2000)) {
      await this.tapTestId(this.selectors.auth.authGateSignInBtn);
    }
    await this.waitForTestId(this.selectors.auth.emailInput);
  }

  async switchToLoginTab(): Promise<void> {
    await this.tapTestId(this.selectors.auth.tabLogin);
  }

  async switchToRegisterTab(): Promise<void> {
    await this.tapTestId(this.selectors.auth.tabRegister);
  }

  async login(email: string, password: string): Promise<void> {
    await this.openFromHeaderIfNeeded();
    await this.switchToLoginTab();
    await this.typeTestId(this.selectors.auth.emailInput, email);
    await this.typeTestId(this.selectors.auth.passwordInput, password);
    await this.tapTestId(this.selectors.auth.submitBtn);
  }

  async register(
    fullName: string,
    institution: string,
    email: string,
    password: string
  ): Promise<void> {
    await this.openFromHeaderIfNeeded();
    await this.switchToRegisterTab();
    await this.typeTestId(this.selectors.auth.fullNameInput, fullName);
    await this.typeTestId(this.selectors.auth.institutionInput, institution);
    await this.typeTestId(this.selectors.auth.emailInput, email);
    await this.typeTestId(this.selectors.auth.passwordInput, password);
    await this.tapTestId(this.selectors.auth.submitBtn);
  }

  async getErrorMessage(): Promise<string> {
    return this.getTextByTestId(this.selectors.auth.errorText);
  }

  async configureCustomApiUrl(url: string): Promise<void> {
    await this.openFromHeaderIfNeeded();
    const isInputVisible = await this.isTestIdVisible(this.selectors.auth.apiUrlInput, 1200);
    if (!isInputVisible) {
      await this.tapTestId(this.selectors.auth.apiConfigToggle);
    }
    await this.typeTestId(this.selectors.auth.apiUrlInput, url);
    const saveBtns = await this.driver.$$('android=new UiSelector().text("Save")');
    if (saveBtns.length > 0 && (await saveBtns[0].isDisplayed().catch(() => false))) {
      await saveBtns[0].click();
    }
  }

  async hasGoogleButton(): Promise<boolean> {
    return this.isTestIdVisible(this.selectors.auth.googleSignInBtn, 3000);
  }
}
