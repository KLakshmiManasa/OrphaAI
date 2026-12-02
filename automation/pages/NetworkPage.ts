import { AppDriver } from '../drivers/driverFactory';
import { BasePage } from './BasePage';

export class NetworkPage extends BasePage {
  constructor(driver: AppDriver) {
    super(driver);
  }

  async openTab(): Promise<void> {
    await this.navigateTab('network');
    await this.waitForTestId(this.selectors.network.screen);
  }

  async switchToDiseaseMode(): Promise<void> {
    await this.tapTestId(this.selectors.network.modeDisease);
  }

  async switchToDrugMode(): Promise<void> {
    await this.tapTestId(this.selectors.network.modeDrug);
  }

  async selectFilter(filterKey: string): Promise<void> {
    await this.tapTestId(`${this.selectors.network.filterPrefix}${filterKey.toLowerCase()}`);
  }

  async zoomIn(): Promise<void> {
    await this.tapTestId(this.selectors.network.zoomIn);
  }

  async zoomOut(): Promise<void> {
    await this.tapTestId(this.selectors.network.zoomOut);
  }

  async zoomReset(): Promise<void> {
    await this.tapTestId(this.selectors.network.zoomReset);
  }

  async openPicker(): Promise<void> {
    await this.tapTestId(this.selectors.network.pickerTrigger);
  }

  async openSelectedDossier(): Promise<void> {
    await this.tapTestId(this.selectors.network.openDossier);
  }
}
