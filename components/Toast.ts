import { Page, Locator } from '@playwright/test';

export class Toast {
  private readonly root: Locator;

  constructor(page: Page) {
    this.root = page.locator('[data-testid="toast"], [role="status"], .toast');
  }

  async getMessage(): Promise<string> {
    await this.root.waitFor({ state: 'visible', timeout: 5000 });
    return (await this.root.textContent()) ?? '';
  }

  async waitForSuccess(): Promise<void> {
    await this.root
      .filter({ hasText: /success|created|updated|saved/i })
      .waitFor({ state: 'visible' });
  }

  async waitForError(): Promise<void> {
    await this.root.filter({ hasText: /error|failed|invalid/i }).waitFor({ state: 'visible' });
  }
}
