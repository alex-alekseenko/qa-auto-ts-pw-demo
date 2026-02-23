import { test as base } from './logger.fixture.js';
import { LoginPage } from '../pages/LoginPage.js';
import { DashboardPage } from '../pages/DashboardPage.js';
import { SettingsPage } from '../pages/SettingsPage.js';
import { ProjectPage } from '../pages/ProjectPage.js';
import { IssuePage } from '../pages/IssuePage.js';
import { BoardPage } from '../pages/BoardPage.js';

interface PageObjectFixtures {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  settingsPage: SettingsPage;
  projectPage: ProjectPage;
  issuePage: IssuePage;
  boardPage: BoardPage;
}

export const test = base.extend<PageObjectFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  settingsPage: async ({ page }, use) => {
    await use(new SettingsPage(page));
  },
  projectPage: async ({ page }, use) => {
    await use(new ProjectPage(page));
  },
  issuePage: async ({ page }, use) => {
    await use(new IssuePage(page));
  },
  boardPage: async ({ page }, use) => {
    await use(new BoardPage(page));
  },
});

export { expect } from '@playwright/test';
