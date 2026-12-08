import { AppDriver } from '../drivers/driverFactory';
import { BasePage } from './BasePage';

export class ChatbotPage extends BasePage {
  constructor(driver: AppDriver) {
    super(driver);
  }

  async openModal(): Promise<void> {
    if (await this.isTestIdVisible(this.selectors.chatbot.messageInput, 800)) return;
    await this.ensureOnMainTabs();
    await this.tapTestId(this.selectors.chatbot.floatingLauncher);
    await this.waitForTestId(this.selectors.chatbot.messageInput);
  }

  async closeModal(): Promise<void> {
    if (await this.isTestIdVisible(this.selectors.chatbot.closeBtn, 1500)) {
      await this.tapTestId(this.selectors.chatbot.closeBtn);
    }
  }

  async toggleSettings(): Promise<void> {
    await this.tapTestId(this.selectors.chatbot.settingsBtn);
  }

  async setOllamaHostUrl(hostUrl: string): Promise<void> {
    if (!(await this.isTestIdVisible(this.selectors.chatbot.hostInput, 1200))) {
      await this.toggleSettings();
    }
    await this.typeTestId(this.selectors.chatbot.hostInput, hostUrl);
    await this.tapTestId(this.selectors.chatbot.hostSave);
  }

  async probeOllamaHealth(): Promise<void> {
    if (!(await this.isTestIdVisible(this.selectors.chatbot.checkBtn, 1200))) {
      await this.toggleSettings();
    }
    await this.tapTestId(this.selectors.chatbot.checkBtn);
  }

  async sendMessage(prompt: string): Promise<void> {
    await this.openModal();
    await this.typeTestId(this.selectors.chatbot.messageInput, prompt);
    await this.tapTestId(this.selectors.chatbot.sendBtn);
  }

  async clearConversation(): Promise<void> {
    await this.tapTestId(this.selectors.chatbot.clearBtn);
  }
}
