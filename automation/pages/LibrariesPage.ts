import { APPIUM_CONFIG } from '../config/appium.config';
import { AppDriver } from '../drivers/driverFactory';
import { BasePage } from './BasePage';

export class DrugLibraryPage extends BasePage {
  constructor(driver: AppDriver) {
    super(driver);
  }

  async openTab(): Promise<void> {
    await this.navigateTab('drugs');
    await this.waitForTestId(this.selectors.drugs.searchInput);
  }

  async searchDrug(query: string): Promise<void> {
    await this.openTab();
    await this.typeTestId(this.selectors.drugs.searchInput, query);
    await this.tapTestId(this.selectors.drugs.searchButton);
  }

  async selectCategoryFilter(filterKey: string): Promise<void> {
    await this.tapTestId(`${this.selectors.drugs.filterPrefix}${filterKey.toLowerCase()}`);
  }

  async tapFindDiseasesOnFirstMatch(): Promise<void> {
    const btn = await this.byTestIdPrefix(this.selectors.drugs.findDiseasesPrefix);
    await btn.waitForDisplayed({ timeout: APPIUM_CONFIG.defaultTimeoutMs });
    await btn.click();
  }
}

export class DiseaseLibraryPage extends BasePage {
  constructor(driver: AppDriver) {
    super(driver);
  }

  async openTab(): Promise<void> {
    await this.navigateTab('diseases');
    await this.waitForTestId(this.selectors.diseases.searchInput);
  }

  async searchDisease(query: string): Promise<void> {
    await this.openTab();
    await this.typeTestId(this.selectors.diseases.searchInput, query);
    await this.tapTestId(this.selectors.diseases.searchButton);
  }

  async selectAreaFilter(areaKey: string): Promise<void> {
    await this.tapTestId(`${this.selectors.diseases.filterPrefix}${areaKey.toLowerCase()}`);
  }

  async tapScreenDiseaseOnFirstMatch(): Promise<void> {
    const btn = await this.byTestIdPrefix(this.selectors.diseases.screenPrefix);
    await btn.waitForDisplayed({ timeout: APPIUM_CONFIG.defaultTimeoutMs });
    await btn.click();
  }
}
