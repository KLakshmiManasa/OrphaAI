import { WebDriver } from 'selenium-webdriver';
import { WebBasePage } from './WebBasePage';

export class WebHomePage extends WebBasePage {
  constructor(driver: WebDriver) {
    super(driver);
  }

  async navigateDesktopNav(
    route: 'home' | 'predict' | 'network' | 'drugs' | 'diseases'
  ): Promise<void> {
    const desktopId = `desktop-nav-${route}`;
    if (await this.isVisibleByTestId(desktopId, 1200)) {
      await this.clickTestId(desktopId);
    } else {
      await this.clickTestId(`tab-${route}`);
    }
  }

  async isLoggedIn(): Promise<boolean> {
    return this.isVisibleByTestId('header-profile-btn', 2000);
  }

  async signOut(): Promise<void> {
    await this.clickTestId('header-profile-btn');
    await this.clickTestId('header-signout-btn');
    await this.waitVisibleByTestId('header-signin-btn');
  }
}
