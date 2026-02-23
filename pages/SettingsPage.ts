import { Page } from '@playwright/test';
import { BasePage } from './BasePage.js';

export class SettingsPage extends BasePage {
  private readonly displayNameInput = this.page.locator(
    '//input[contains(translate(@placeholder, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "display name") or @name="display_name" or @id="displayName"]'
  );
  private readonly saveButton = this.page.locator(
    '//button[@type="submit" and (contains(normalize-space(), "Save") or contains(normalize-space(), "Update"))]'
  );

  constructor(page: Page) {
    super(page);
  }

  async goto(): Promise<void> {
    await this.navigate('/profile/');
  }

  async updateDisplayName(name: string): Promise<void> {
    await this.displayNameInput.clear();
    await this.displayNameInput.fill(name);
    await this.saveButton.click();
  }
}
