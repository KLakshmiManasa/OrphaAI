import { AppDriver } from '../drivers/driverFactory';
import { BasePage } from './BasePage';

export class AdminPage extends BasePage {
  constructor(driver: AppDriver) {
    super(driver);
  }

  async isAdminPortalVisible(): Promise<boolean> {
    return this.isTestIdVisible(this.selectors.admin.screen, 2500);
  }
}
