import { test, expect } from '../../fixtures/base.fixture.js';
import * as allure from 'allure-js-commons';
import { env } from '../../config/env.config.js';

test.describe('Authentication', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
  });

  test('should display the login form @smoke @auth', async ({ loginPage, log }) => {
    await allure.epic('Authentication');
    await allure.feature('Login');
    await allure.severity('critical');

    log.info('Verifying login form is visible');

    // Step 1 of the two-step login: email + Continue button
    await expect(loginPage.page.locator('//input[@type="email"]')).toBeVisible();
    await expect(loginPage.page.locator('//button[normalize-space()="Continue"]')).toBeVisible();
  });

  test('should show error on invalid credentials @regression @auth', async ({ loginPage, log }) => {
    await allure.epic('Authentication');
    await allure.feature('Login');
    await allure.severity('normal');

    log.info('Attempting login with invalid credentials');

    await loginPage.login(env.TEST_USERNAME, 'wrong_password_xyz_123!');

    const errorText = await loginPage.getErrorMessage();
    expect(errorText).toMatch(
      /invalid|incorrect|wrong|not found|authentication failed|please try again/i
    );
  });

  test('should login successfully with valid credentials @smoke @auth', async ({
    loginPage,
    page,
    log,
  }) => {
    await allure.epic('Authentication');
    await allure.feature('Login');
    await allure.severity('blocker');

    log.info('Logging in with test user credentials');

    await loginPage.loginAsTestUser();

    await page.waitForURL(/(\/[\w-]+\/)/, { timeout: 15_000 });
    expect(page.url()).not.toContain('sign-in');
    log.info({ url: page.url() }, 'Login successful');
  });
});
