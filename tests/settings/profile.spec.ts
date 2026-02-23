import { test, expect } from '../../fixtures/base.fixture.js';
import * as allure from 'allure-js-commons';

test.describe('User Profile Settings', () => {
  test('should navigate to profile settings @regression', async ({ settingsPage, page, log }) => {
    await allure.epic('Settings');
    await allure.feature('Profile Settings');
    await allure.severity('normal');

    log.info('Navigating to profile settings');
    await settingsPage.goto();

    await page.waitForLoadState('domcontentloaded');
    expect(page.url()).toContain('/profile');
  });
});
