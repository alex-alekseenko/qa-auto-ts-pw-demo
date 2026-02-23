import { mergeTests } from '@playwright/test';
import { test as pageObjectsTest } from './page-objects.fixture.js';
import { test as artifactsTest } from './artifacts.fixture.js';

export const test = mergeTests(pageObjectsTest, artifactsTest);

export { expect } from '@playwright/test';

export type { LoginPage } from '../pages/LoginPage.js';
export type { DashboardPage } from '../pages/DashboardPage.js';
export type { SettingsPage } from '../pages/SettingsPage.js';
export type { ProjectPage } from '../pages/ProjectPage.js';
export type { IssuePage } from '../pages/IssuePage.js';
export type { BoardPage } from '../pages/BoardPage.js';
