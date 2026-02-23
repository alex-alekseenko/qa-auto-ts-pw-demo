import { Locator } from '@playwright/test';

export class Modal {
  constructor(private readonly root: Locator) {}

  get title(): Locator {
    return this.root.getByRole('heading');
  }

  get confirmButton(): Locator {
    return this.root.getByRole('button', { name: /confirm|submit|create/i });
  }

  get cancelButton(): Locator {
    return this.root.getByRole('button', { name: /cancel|close/i });
  }

  get body(): Locator {
    return this.root;
  }

  async confirmAndWaitForClose(): Promise<void> {
    await this.confirmButton.click();
    await this.root.waitFor({ state: 'hidden' });
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
    await this.root.waitFor({ state: 'hidden' });
  }

  async isVisible(): Promise<boolean> {
    return this.root.isVisible();
  }
}
