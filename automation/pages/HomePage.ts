import { AppDriver } from '../drivers/driverFactory';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  constructor(driver: AppDriver) {
    super(driver);
  }

  async waitForReady(): Promise<void> {
    await this.waitForTestId(this.selectors.header.brandHome, 25000);
    await this.waitForText('Drug Repurposing');
  }

  async openHomeViaLogo(): Promise<void> {
    await this.tapTestId(this.selectors.header.brandHome);
  }

  async tapSignInHeaderButton(): Promise<void> {
    await this.tapTestId(this.selectors.header.signInBtn);
  }

  async signOutFromHeader(): Promise<void> {
    await this.tapTestId(this.selectors.header.profileBtn);
    await this.tapTestId(this.selectors.header.signOutBtn);
    await this.waitForTestId(this.selectors.header.signInBtn);
  }

  async isLoggedIn(): Promise<boolean> {
    return this.isTestIdVisible(this.selectors.header.profileBtn, 2500);
  }

  async isCopilotHeaderHidden(): Promise<boolean> {
    const visible = await this.isTestIdVisible(this.selectors.header.copilotBtn, 1500);
    return !visible;
  }

  async tapModuleCard(moduleKey: string): Promise<void> {
    await this.tapTestId(`${this.selectors.home.modulePrefix}${moduleKey.toLowerCase()}`);
  }
}
