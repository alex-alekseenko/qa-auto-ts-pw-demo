import { Page } from '@playwright/test';
import { BasePage } from './BasePage.js';

export class IssuePage extends BasePage {
  // Sidebar project link that contains /projects/{id}/issues
  private readonly projectIssuesLink = this.page
    .locator('aside a[href*="/projects/"][href*="/issues"]')
    .first();

  // Header "Add work item" button (primary blue)
  private readonly addWorkItemButton = this.page
    .locator(
      'button[data-ph-element="work_items_header_add_work_item_button"], button:has-text("Add work item")'
    )
    .first();

  // Create dialog elements
  private readonly dialogTitleInput = this.page.locator(
    'div[role="dialog"] input#name[placeholder="Title"]'
  );
  private readonly dialogDescription = this.page.locator(
    'div[role="dialog"] .tiptap.ProseMirror[contenteditable="true"]'
  );
  private readonly dialogSaveButton = this.page.locator(
    'div[role="dialog"] button:has-text("Save")'
  );

  // Issue rows in the list view (each issue has an ID button like TESTW-1)
  private readonly issueRows = this.page.locator('a[href*="/browse/"]');

  constructor(page: Page) {
    super(page);
  }

  async navigateToIssues(): Promise<void> {
    this.log.info('Navigating to Work Items');
    // The sidebar project link has target="_blank", so extract href and navigate directly
    await this.projectIssuesLink.waitFor({ state: 'visible', timeout: 10_000 });
    const href = await this.projectIssuesLink.getAttribute('href');
    if (!href) throw new Error('Could not find project issues link href in sidebar');
    await this.page.goto(href);
    await this.page.waitForLoadState('domcontentloaded');
    await this.waitForAppLoaded();
    await this.addWorkItemButton.waitFor({ state: 'visible', timeout: 15_000 });
  }

  async clickCreateIssue(): Promise<void> {
    this.log.info('Opening create work item dialog');
    await this.addWorkItemButton.click();
    await this.dialogTitleInput.waitFor({ state: 'visible', timeout: 10_000 });
  }

  async fillIssueTitle(title: string): Promise<void> {
    await this.dialogTitleInput.fill(title);
  }

  async fillIssueDescription(description: string): Promise<void> {
    await this.dialogDescription.click();
    await this.dialogDescription.pressSequentially(description, { delay: 10 });
  }

  /**
   * Click Save in the create-issue dialog and wait for the API response.
   * Returns the browse path (e.g. "/test-workspace/browse/TESTW-67/") or null.
   */
  async submitIssue(): Promise<string | null> {
    this.log.info('Saving work item');
    const responsePromise = this.page
      .waitForResponse(
        (resp) => resp.request().method() === 'POST' && resp.url().includes('/issues') && resp.ok()
      )
      .catch(() => null);

    await this.dialogSaveButton.click();
    const resp = await responsePromise;

    let browsePath: string | null = null;
    if (resp) {
      try {
        const data = await resp.json();
        const prefix = data.project_detail?.identifier ?? data.project__identifier ?? 'TESTW';
        const seq = data.sequence_id;
        if (seq != null) {
          const wsSlug = this.page.url().match(/\/([^/]+)\/projects\//)?.[1] ?? 'test-workspace';
          browsePath = `/${wsSlug}/browse/${prefix}-${seq}/`;
          this.log.info({ browsePath }, 'Issue created');
        }
      } catch {
        this.log.warn('Could not parse issue creation response');
      }
    }

    await this.dialogTitleInput.waitFor({ state: 'hidden', timeout: 10_000 });
    return browsePath;
  }

  /**
   * Create an issue via the dialog and return its browse path.
   * The issue list is paginated, so the new item may not appear in the
   * visible DOM.  Use the returned path to navigate directly to the issue.
   */
  async createIssue(title: string, description?: string): Promise<string | null> {
    this.log.info({ title }, 'Creating work item');
    await this.clickCreateIssue();
    await this.fillIssueTitle(title);
    if (description) {
      await this.fillIssueDescription(description);
    }
    return await this.submitIssue();
  }

  async openIssue(issueTitle: string): Promise<void> {
    this.log.info({ issueTitle }, 'Opening issue');
    const issue = this.page.locator(`a[href*="/browse/"]`).filter({ hasText: issueTitle }).first();
    await issue.waitFor({ state: 'visible', timeout: 10_000 });
    // Extract href and navigate directly to avoid peek-view or target="_blank"
    const href = await issue.getAttribute('href');
    if (!href) throw new Error(`Could not find href for issue "${issueTitle}"`);
    await this.page.goto(href, { waitUntil: 'domcontentloaded' });
    await this.waitForAppLoaded();
  }

  /**
   * Change the state of an issue from the list view by clicking the inline status badge.
   * Each issue row has a clickable status button (e.g., "Backlog", "Todo").
   */
  async changeStateInline(issueId: string, targetState: string): Promise<void> {
    this.log.info({ issueId, targetState }, 'Changing issue state inline');
    // Find the issue row, then click its status button
    const issueRow = this.page.locator(`button:has-text("${issueId}")`).first();
    // The status button is a sibling — find the row's parent and locate the status button
    const rowContainer = issueRow
      .locator('xpath=ancestor::div[contains(@class, "group/")]')
      .first();
    const statusButton = rowContainer
      .locator(
        'button:has-text("Backlog"), button:has-text("Todo"), button:has-text("In Progress"), button:has-text("Done"), button:has-text("Cancelled")'
      )
      .first();
    await statusButton.click();

    // Select the target state from the dropdown
    const option = this.page
      .locator(
        `[role="option"]:has-text("${targetState}"), [role="listbox"] button:has-text("${targetState}")`
      )
      .first();
    await option.waitFor({ state: 'visible', timeout: 5_000 });
    await option.click();
  }

  /**
   * Change the state of an issue from its detail page.
   * The state dropdown is a button showing the current state name.
   */
  async changeState(targetState: string): Promise<void> {
    this.log.info({ targetState }, 'Changing issue state');
    // On the detail page, find the state badge button
    const stateButton = this.page
      .locator(
        'button:has-text("Backlog"), button:has-text("Todo"), button:has-text("In Progress"), button:has-text("Done"), button:has-text("Cancelled")'
      )
      .first();
    await stateButton.waitFor({ state: 'visible', timeout: 5_000 });
    await stateButton.click();

    // Select from the headless-ui combobox dropdown
    const stateOption = this.page.getByRole('option', {
      name: new RegExp(`^${targetState}$`, 'i'),
    });
    await stateOption.waitFor({ state: 'visible', timeout: 5_000 });
    await stateOption.click();

    // Wait for dropdown to close
    await stateOption.waitFor({ state: 'hidden', timeout: 5_000 }).catch(() => {});
  }

  async changePriority(priority: string): Promise<void> {
    this.log.info({ priority }, 'Changing issue priority');
    // Priority button shows current priority text (None/Urgent/High/Medium/Low)
    const priorityButton = this.page
      .locator(
        'button:has-text("Urgent"), button:has-text("High"), button:has-text("Medium"), button:has-text("Low"), button:has-text("None")'
      )
      .first();
    await priorityButton.waitFor({ state: 'visible', timeout: 5_000 });
    await priorityButton.click();

    const priorityOption = this.page
      .getByRole('option', { name: new RegExp(priority, 'i') })
      .or(this.page.locator(`button:has-text("${priority}")`).last());
    await priorityOption.waitFor({ state: 'visible', timeout: 5_000 });
    await priorityOption.click();
  }

  async isIssueVisibleInList(issueTitle: string): Promise<boolean> {
    return this.page
      .locator(`a[href*="/browse/"]`)
      .filter({ hasText: issueTitle })
      .first()
      .isVisible();
  }

  async getIssueCount(): Promise<number> {
    return this.issueRows.count();
  }
}
