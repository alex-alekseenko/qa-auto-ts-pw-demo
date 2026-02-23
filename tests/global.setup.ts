import { test as setup, expect } from '@playwright/test';
import { STORAGE_STATE_PATH } from '../config/test.config.js';
import { env } from '../config/env.config.js';
import * as path from 'path';
import * as fs from 'fs';

setup('authenticate as test user', async ({ page }) => {
  const authDir = path.dirname(STORAGE_STATE_PATH);
  if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true });
  }

  await page.goto('/');
  await page.waitForLoadState('domcontentloaded');

  await page.locator('//input[@type="email"]').fill(env.TEST_USERNAME);
  await page.locator('//button[normalize-space()="Continue"]').click();
  await page.locator('//input[@id="password"]').fill(env.TEST_PASSWORD);
  await page.locator('//button[normalize-space()="Go to workspace"]').click();

  await page.waitForURL(/(\/[\w-]+\/)/, { timeout: 15_000 });

  expect(page.url()).not.toContain('sign-in');

  await page.context().storageState({ path: STORAGE_STATE_PATH });
});
