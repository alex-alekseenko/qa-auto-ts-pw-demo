import { Page, Locator } from '@playwright/test';

export class NavigationBar {
  private readonly root: Locator;

  constructor(private readonly page: Page) {
    this.root = page.getByRole('navigation', { name: /main/i });
  }

  get homeLink(): Locator {
    return this.root.getByRole('link', { name: /home/i });
  }

  get profileMenu(): Locator {
    return this.root.getByRole('button', { name: /profile|account/i });
  }

  async openProfileMenu(): Promise<void> {
    await this.profileMenu.click();
  }
}
