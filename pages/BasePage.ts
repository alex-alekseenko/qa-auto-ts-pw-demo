import { Page, Locator } from '@playwright/test';
import { createLogger } from '../utils/logger.js';
import { Logger, ILogObj } from 'tslog';

export abstract class BasePage {
  protected readonly log: Logger<ILogObj>;

  constructor(readonly page: Page) {
    this.log = createLogger(this.constructor.name);
  }

  async navigate(path: string): Promise<void> {
    this.log.debug({ path }, 'Navigating');
    await this.page.goto(path);
    await this.page.waitForLoadState('domcontentloaded');
  }

  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }

  async waitForUrl(urlOrPattern: string | RegExp): Promise<void> {
    await this.page.waitForURL(urlOrPattern);
  }

  protected async scrollAndClick(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
    await locator.click();
  }

  /**
   * Wait for the Plane SPA to finish loading.
   * Polls for the sidebar `<aside>` element and dismisses any overlay blocking interaction.
   */
  async waitForAppLoaded(): Promise<void> {
    this.log.debug('Waiting for SPA to load');
    await this.page.locator('aside').first().waitFor({ state: 'visible', timeout: 20_000 });

    // Dismiss "Welcome to Plane" product tour modal
    const dismissTour = this.page.locator('text="No thanks, I will explore it myself"');
    if (await dismissTour.isVisible().catch(() => false)) {
      this.log.debug('Dismissing product tour modal');
      await dismissTour.click();
      await dismissTour.waitFor({ state: 'hidden', timeout: 5_000 }).catch(() => {});
    }

    // Dismiss any other overlay/backdrop that blocks interaction
    const overlay = this.page.locator('div.fixed.z-20.bg-backdrop');
    if (await overlay.isVisible().catch(() => false)) {
      this.log.debug('Dismissing overlay');
      await this.page.keyboard.press('Escape');
      await overlay.waitFor({ state: 'hidden', timeout: 5_000 }).catch(() => {});
    }
  }
}
