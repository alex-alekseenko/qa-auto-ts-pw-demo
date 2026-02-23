import { Page } from '@playwright/test';
import { BasePage } from './BasePage.js';
import { env } from '../config/env.config.js';

export class LoginPage extends BasePage {
  private readonly emailInput = this.page.locator('//input[@type="email"]');
  private readonly continueButton = this.page.locator('//button[normalize-space()="Continue"]');
  private readonly passwordInput = this.page.locator('//input[@id="password"]');
  private readonly goToWorkspaceButton = this.page.locator(
    '//button[normalize-space()="Go to workspace"]'
  );
  private readonly errorMessage = this.page.locator('//*[@role="alert"]');

  constructor(page: Page) {
    super(page);
  }

  async goto(): Promise<void> {
    await this.navigate('/');
    await this.waitForUrl(/\/(sign-in|login)/);
  }

  async fillEmail(email: string): Promise<void> {
    await this.emailInput.fill(email);
  }

  async clickContinue(): Promise<void> {
    await this.continueButton.click();
  }

  async fillPassword(password: string): Promise<void> {
    await this.passwordInput.fill(password);
  }

  async clickGoToWorkspace(): Promise<void> {
    await this.goToWorkspaceButton.click();
  }

  async login(email: string, password: string): Promise<void> {
    this.log.info({ email }, 'Logging in');
    await this.fillEmail(email);
    await this.clickContinue();
    await this.fillPassword(password);
    await this.clickGoToWorkspace();
  }

  async loginAsTestUser(): Promise<void> {
    await this.login(env.TEST_USERNAME, env.TEST_PASSWORD);
  }

  async getErrorMessage(): Promise<string> {
    return (await this.errorMessage.textContent()) ?? '';
  }

  async isEmailInputVisible(): Promise<boolean> {
    return this.emailInput.isVisible();
  }

  async isContinueButtonVisible(): Promise<boolean> {
    return this.continueButton.isVisible();
  }
}
