import { test, expect } from '../../fixtures/base.fixture.js';
import * as allure from 'allure-js-commons';

test.describe('Showcase: Known Issue (Broken/Warning)', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('should demonstrate how a broken test (warning) looks in the report @regression @showcase', async ({
    loginPage,
    page,
    log,
  }) => {
    // allure-playwright maps Playwright's "timedOut" status → Allure BROKEN (orange).
    // Set a short test-level timeout so the test times out while waiting
    // for a non-existent element, producing the desired "broken" state.
    test.setTimeout(15_000);

    await allure.epic('Showcase');
    await allure.feature('Report Examples');
    await allure.story('Broken / Warning State');
    await allure.severity('trivial');
    await allure.issue('PLANE-0000', 'Known issue: unstable element lookup');

    log.info('Navigating to login page');
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');

    log.info('Verifying login form is present');
    await expect(loginPage.page.locator('//input[@type="email"]')).toBeVisible();

    log.info('Simulating a broken scenario — waiting for an element that will never appear');
    log.warn('This test is EXPECTED to time out — it exists only for report showcase purposes');

    // Wait for a non-existent element; the 15 s test timeout will fire first,
    // giving the test "timedOut" status → "broken" (orange) in Allure.
    await page.locator('#showcase-nonexistent-element').waitFor({ timeout: 60_000 });
  });
});
