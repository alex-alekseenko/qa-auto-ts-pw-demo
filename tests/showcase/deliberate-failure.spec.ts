import { test, expect } from '../../fixtures/base.fixture.js';
import * as allure from 'allure-js-commons';

test.describe('Showcase: Deliberate Failure', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('should demonstrate how a failed assertion looks in the report @regression @showcase', async ({
    loginPage,
    page,
    log,
  }) => {
    await allure.epic('Showcase');
    await allure.feature('Report Examples');
    await allure.story('Failed Assertion');
    await allure.severity('trivial');

    log.info('Navigating to login page');
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');

    log.info('Verifying login form is present');
    await expect(loginPage.page.locator('//input[@type="email"]')).toBeVisible();

    log.info('About to perform a deliberately failing assertion');
    log.warn('This test is EXPECTED to fail — it exists only for report showcase purposes');

    // This assertion will always fail: page title won't match
    await expect(page).toHaveTitle('This Title Does Not Exist — Deliberate Failure', {
      timeout: 3_000,
    });
  });
});
