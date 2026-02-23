import { test, expect } from '../../fixtures/base.fixture.js';
import * as allure from 'allure-js-commons';
import { generateIssueData } from '../../utils/test-data.generator.js';

test.describe('Ticket Lifecycle', () => {
  test.describe.configure({ timeout: 60_000 });

  test.beforeEach(async ({ page, issuePage }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.waitForURL(/(\/[\w-]+\/)/, { timeout: 30_000, waitUntil: 'domcontentloaded' });
    await issuePage.waitForAppLoaded();
    await issuePage.navigateToIssues();
  });

  test('should create a new work item @smoke @issues', async ({ issuePage, page, log }) => {
    await allure.epic('Issues');
    await allure.feature('Work Item Creation');
    await allure.severity('blocker');

    const issueData = generateIssueData({ priority: 'high' });
    log.info({ title: issueData.title }, 'Creating a new work item');

    const browsePath = await issuePage.createIssue(issueData.title, issueData.description);

    log.info('Verifying work item was created');
    // The list is paginated; navigate to the issue detail page to verify
    expect(browsePath).toBeTruthy();
    await page.goto(browsePath!, { waitUntil: 'domcontentloaded' });
    await issuePage.waitForAppLoaded();
    await expect(page.locator(`text="${issueData.title}"`).first()).toBeVisible({
      timeout: 10_000,
    });
  });

  test('should transition issue through full lifecycle: Backlog → Todo → In Progress → Done @regression @issues', async ({
    issuePage,
    page,
    log,
  }) => {
    await allure.epic('Issues');
    await allure.feature('Issue Lifecycle');
    await allure.story('Full state transition');
    await allure.severity('critical');

    const lifecycle = generateIssueData({ title: `Lifecycle ${Date.now()}`, priority: 'high' });

    // Step 1: Create the issue and navigate to its detail page
    log.info({ title: lifecycle.title }, 'Step 1: Creating issue');
    const browsePath = await issuePage.createIssue(lifecycle.title, lifecycle.description);
    expect(browsePath).toBeTruthy();
    await page.goto(browsePath!, { waitUntil: 'domcontentloaded' });
    await issuePage.waitForAppLoaded();
    await expect(page.locator(`text="${lifecycle.title}"`).first()).toBeVisible({
      timeout: 10_000,
    });

    // Step 2: Transition to "Todo"
    log.info('Step 2: Transitioning to Todo');
    await issuePage.changeState('Todo');
    await expect(page.locator('button:has-text("Todo")').first()).toBeVisible({ timeout: 5_000 });

    // Step 3: Transition to "In Progress"
    log.info('Step 3: Transitioning to In Progress');
    await issuePage.changeState('In Progress');
    await expect(page.locator('button:has-text("In Progress")').first()).toBeVisible({
      timeout: 5_000,
    });

    // Step 4: Transition to "Done"
    log.info('Step 4: Transitioning to Done');
    await issuePage.changeState('Done');
    await expect(page.locator('button:has-text("Done")').first()).toBeVisible({ timeout: 5_000 });

    log.info('Issue lifecycle completed: Backlog → Todo → In Progress → Done');
  });

  test('should transition issue to Cancelled state @regression @issues', async ({
    issuePage,
    page,
    log,
  }) => {
    await allure.epic('Issues');
    await allure.feature('Issue Lifecycle');
    await allure.story('Cancel issue');
    await allure.severity('normal');

    const cancelIssue = generateIssueData({ title: `Cancel ${Date.now()}`, priority: 'low' });

    log.info({ title: cancelIssue.title }, 'Creating issue to cancel');
    const browsePath = await issuePage.createIssue(cancelIssue.title, cancelIssue.description);
    expect(browsePath).toBeTruthy();
    await page.goto(browsePath!, { waitUntil: 'domcontentloaded' });
    await issuePage.waitForAppLoaded();

    log.info('Transitioning to Cancelled');
    await issuePage.changeState('Cancelled');
    await expect(page.locator('button:has-text("Cancelled")').first()).toBeVisible({
      timeout: 5_000,
    });

    log.info('Issue successfully cancelled');
  });

  test('should change issue priority @regression @issues', async ({ issuePage, page, log }) => {
    await allure.epic('Issues');
    await allure.feature('Issue Properties');
    await allure.story('Change priority');
    await allure.severity('normal');

    const priorityIssue = generateIssueData({ title: `Priority ${Date.now()}`, priority: 'low' });

    log.info({ title: priorityIssue.title }, 'Creating issue to test priority change');
    const browsePath = await issuePage.createIssue(priorityIssue.title);
    expect(browsePath).toBeTruthy();
    await page.goto(browsePath!, { waitUntil: 'domcontentloaded' });
    await issuePage.waitForAppLoaded();

    log.info('Changing priority to Urgent');
    await issuePage.changePriority('Urgent');
    await expect(page.locator('button:has-text("Urgent")').first()).toBeVisible({ timeout: 5_000 });

    log.info('Priority changed successfully');
  });
});
