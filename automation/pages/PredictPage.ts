import { AppDriver } from '../drivers/driverFactory';
import { BasePage } from './BasePage';

export class PredictPage extends BasePage {
  constructor(driver: AppDriver) {
    super(driver);
  }

  async openTab(): Promise<void> {
    await this.navigateTab('predict');
  }

  async runPrediction(diseaseName: string): Promise<void> {
    await this.openTab();
    if (!(await this.isTestIdVisible(this.selectors.predict.diseaseInput, 0))) {
      await this.scrollToTopSafe();
    }
    if (await this.isTestIdVisible(this.selectors.predict.diseaseClear, 0)) {
      await this.tapTestId(this.selectors.predict.diseaseClear);
    }
    await this.typeTestId(this.selectors.predict.diseaseInput, diseaseName);
    await this.driver.pause(450);
    await this.tapTestId(this.selectors.predict.runButton);
    await this.waitForText('Prediction Results for', 25000);
  }

  async clearDiseaseInput(): Promise<void> {
    if (await this.isTestIdVisible(this.selectors.predict.diseaseClear, 0)) {
      await this.tapTestId(this.selectors.predict.diseaseClear);
    } else {
      await this.typeTestId(this.selectors.predict.diseaseInput, '');
    }
  }

  async tapExampleChip(exampleDisease: string): Promise<void> {
    await this.tapTestId(`${this.selectors.predict.examplePrefix}${exampleDisease}`);
  }

  async selectActionFilter(filterKey: 'all' | 'inhibitors' | 'agonists'): Promise<void> {
    await this.tapTestId(`${this.selectors.predict.filterPrefix}${filterKey}`);
  }

  async triggerCsvExport(): Promise<void> {
    await this.tapTestId(this.selectors.predict.exportCsv);
  }

  async triggerPdfExport(): Promise<void> {
    await this.tapTestId(this.selectors.predict.exportPdf);
  }

  async openFirstCandidateDossier(): Promise<void> {
    await this.tapTestIdPrefix(this.selectors.predict.candidateDossierPrefix);
    await this.waitForTestId(this.selectors.dossier.closeBtn);
  }

  async switchDossierTab(tabId: string): Promise<void> {
    await this.tapTestId(`${this.selectors.dossier.tabPrefix}${tabId}`);
  }

  async closeDossier(): Promise<void> {
    await this.tapTestId(this.selectors.dossier.closeBtn);
  }
}
