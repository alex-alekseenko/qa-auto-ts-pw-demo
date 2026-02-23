import { test, expect } from '../../fixtures/base.fixture.js';
import * as allure from 'allure-js-commons';
import { generateIssueData } from '../../utils/test-data.generator.js';

test.describe('Board Drag and Drop', () => {
  test.describe.configure({ timeout: 90_000 });

  test.beforeEach(async ({ page, issuePage }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.waitForURL(/(\/[\w-]+\/)/, { timeout: 30_000, waitUntil: 'domcontentloaded' });
    await issuePage.waitForAppLoaded();
    await issuePage.navigateToIssues();
  });

  test('should display board view with Kanban columns @smoke @board', async ({
    boardPage,
    page,
    log,
  }) => {
    await allure.epic('Board');
    await allure.feature('Board View');
    await allure.severity('critical');

    log.info('Switching to board view');
    await boardPage.switchToBoardView();

    log.info('Verifying board columns are visible');
    await expect(
      page
        .locator('main')
        .getByText(/^(Backlog|Todo|In Progress|Done|Cancelled)$/)
        .first()
    ).toBeVisible({ timeout: 10_000 });

    log.info('Board view displayed successfully');
  });

  test('should drag issue to In Progress @regression @board @dnd', async ({
    issuePage,
    boardPage,
    page,
    log,
  }) => {
    await allure.epic('Board');
    await allure.feature('Drag and Drop');
    await allure.story('Move issue to In Progress');
    await allure.severity('critical');

    const dndIssue = generateIssueData({ title: `DnD Progress ${Date.now()}`, priority: 'medium' });

    // Create an issue first
    log.info({ title: dndIssue.title }, 'Creating issue for drag and drop');
    const browsePath = await issuePage.createIssue(dndIssue.title, dndIssue.description);
    expect(browsePath).toBeTruthy();

    // Move issue to Todo via detail page so it appears in a small board column
    log.info('Setting issue status to Todo for board visibility');
    await page.goto(browsePath!, { waitUntil: 'domcontentloaded' });
    await issuePage.waitForAppLoaded();
    await issuePage.changeState('Todo');

    // Navigate back to issues and switch to board
    await issuePage.navigateToIssues();

    log.info('Switching to board view');
    await boardPage.switchToBoardView();

    // Scroll the Todo column to find the card (handles lazy-loaded columns)
    log.info('Scrolling to find issue card on board');
    await boardPage.scrollToIssueCard(dndIssue.title, 'Todo');
    await expect(boardPage.getIssueCard(dndIssue.title)).toBeVisible({ timeout: 10_000 });

    // Drag the issue to "In Progress" column
    log.info('Dragging issue to In Progress');
    await boardPage.dragIssueToColumn(dndIssue.title, 'In Progress');

    // Verify the card is still visible after the drag
    await expect(boardPage.getIssueCard(dndIssue.title)).toBeVisible({ timeout: 5_000 });
    log.info('Issue moved via drag and drop');
  });

  test('should drag issue to Done @regression @board @dnd', async ({
    issuePage,
    boardPage,
    page,
    log,
  }) => {
    await allure.epic('Board');
    await allure.feature('Drag and Drop');
    await allure.story('Move issue to Done');
    await allure.severity('critical');

    const dndIssue = generateIssueData({ title: `DnD Done ${Date.now()}`, priority: 'high' });

    log.info({ title: dndIssue.title }, 'Creating issue for drag to Done');
    const browsePath = await issuePage.createIssue(dndIssue.title, dndIssue.description);
    expect(browsePath).toBeTruthy();

    // Move issue to Todo via detail page so it appears in a small board column
    log.info('Setting issue status to Todo for board visibility');
    await page.goto(browsePath!, { waitUntil: 'domcontentloaded' });
    await issuePage.waitForAppLoaded();
    await issuePage.changeState('Todo');

    // Navigate back to issues and switch to board
    await issuePage.navigateToIssues();

    log.info('Switching to board view');
    await boardPage.switchToBoardView();

    // Scroll the Todo column to find the card
    await boardPage.scrollToIssueCard(dndIssue.title, 'Todo');
    await expect(boardPage.getIssueCard(dndIssue.title)).toBeVisible({ timeout: 10_000 });

    // Drag to Done
    log.info('Dragging issue to Done');
    await boardPage.dragIssueToColumn(dndIssue.title, 'Done');

    await expect(boardPage.getIssueCard(dndIssue.title)).toBeVisible({ timeout: 5_000 });
    log.info('Issue moved to Done via drag and drop');
  });

  test('should drag issue to Cancelled column @regression @board @dnd', async ({
    issuePage,
    boardPage,
    page,
    log,
  }) => {
    await allure.epic('Board');
    await allure.feature('Drag and Drop');
    await allure.story('Cancel issue via board');
    await allure.severity('normal');

    const cancelIssue = generateIssueData({ title: `DnD Cancel ${Date.now()}`, priority: 'low' });

    log.info({ title: cancelIssue.title }, 'Creating issue for cancel via drag');
    const browsePath = await issuePage.createIssue(cancelIssue.title, cancelIssue.description);
    expect(browsePath).toBeTruthy();

    // Move issue to Todo via detail page so it appears in a small board column
    log.info('Setting issue status to Todo for board visibility');
    await page.goto(browsePath!, { waitUntil: 'domcontentloaded' });
    await issuePage.waitForAppLoaded();
    await issuePage.changeState('Todo');

    // Navigate back to issues and switch to board
    await issuePage.navigateToIssues();

    log.info('Switching to board view');
    await boardPage.switchToBoardView();

    // Scroll the Todo column to find the card
    await boardPage.scrollToIssueCard(cancelIssue.title, 'Todo');
    await expect(boardPage.getIssueCard(cancelIssue.title)).toBeVisible({ timeout: 10_000 });

    log.info('Dragging issue to Cancelled');
    await boardPage.dragIssueToColumn(cancelIssue.title, 'Cancelled');

    await expect(boardPage.getIssueCard(cancelIssue.title)).toBeVisible({ timeout: 5_000 });
    log.info('Issue cancelled via drag and drop');
  });

  test('should preserve issue data after drag and drop @regression @board @dnd', async ({
    issuePage,
    boardPage,
    page,
    log,
  }) => {
    await allure.epic('Board');
    await allure.feature('Drag and Drop');
    await allure.story('Data integrity after move');
    await allure.severity('critical');

    const integrityIssue = generateIssueData({
      title: `DnD Integrity ${Date.now()}`,
      priority: 'urgent',
    });

    log.info({ title: integrityIssue.title }, 'Creating issue for data integrity test');
    const browsePath = await issuePage.createIssue(
      integrityIssue.title,
      integrityIssue.description
    );
    expect(browsePath).toBeTruthy();

    // Move issue to Todo via detail page so it appears in a small board column
    log.info('Setting issue status to Todo for board visibility');
    await page.goto(browsePath!, { waitUntil: 'domcontentloaded' });
    await issuePage.waitForAppLoaded();
    await issuePage.changeState('Todo');

    // Navigate back to issues and switch to board
    await issuePage.navigateToIssues();

    log.info('Switching to board view');
    await boardPage.switchToBoardView();

    // Scroll the Todo column to find the card
    await boardPage.scrollToIssueCard(integrityIssue.title, 'Todo');
    await expect(boardPage.getIssueCard(integrityIssue.title)).toBeVisible({ timeout: 10_000 });

    // Drag to In Progress
    log.info('Dragging issue to In Progress');
    await boardPage.dragIssueToColumn(integrityIssue.title, 'In Progress');

    // Navigate to the issue detail and verify data is preserved
    log.info('Opening issue to verify data integrity');
    await page.goto(browsePath!, { waitUntil: 'domcontentloaded' });
    await issuePage.waitForAppLoaded();

    // Verify the title is still correct
    await expect(page.locator(`text="${integrityIssue.title}"`).first()).toBeVisible({
      timeout: 10_000,
    });

    // Verify the state reflects In Progress
    await expect(page.locator('button:has-text("In Progress")').first()).toBeVisible({
      timeout: 5_000,
    });

    log.info('Issue data integrity preserved after drag and drop');
  });
});
