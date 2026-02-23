import { Page } from '@playwright/test';
import { BasePage } from './BasePage.js';

export class DashboardPage extends BasePage {
  private readonly workspaceTitle = this.page.locator('//h1[1]');
  private readonly newProjectButton = this.page.locator(
    '//button[contains(normalize-space(), "New Project") or contains(normalize-space(), "New project")]'
  );
  private readonly projectsSidebar = this.page.locator(
    '//nav[@aria-label="Projects" or @aria-label="projects"]'
  );

  constructor(page: Page) {
    super(page);
  }

  async goto(): Promise<void> {
    await this.navigate('/');
    await this.waitForUrl(/\/[\w-]+\//);
  }

  async getWorkspaceTitle(): Promise<string> {
    return (await this.workspaceTitle.textContent()) ?? '';
  }

  async isProjectsSidebarVisible(): Promise<boolean> {
    return this.projectsSidebar.isVisible();
  }

  async clickNewProject(): Promise<void> {
    await this.newProjectButton.click();
  }
}
