import { test, expect } from '../../fixtures/base.fixture.js';
import * as allure from 'allure-js-commons';

test.describe('Dashboard', () => {
  test('should display workspace dashboard after login @smoke', async ({
    dashboardPage,
    page,
    log,
  }) => {
    await allure.epic('Dashboard');
    await allure.feature('Overview');
    await allure.severity('critical');

    log.info('Navigating to dashboard');
    await dashboardPage.goto();

    log.info('Verifying page loaded');
    await expect(page).toHaveURL(/(\/[\w-]+\/)/);
  });
});
