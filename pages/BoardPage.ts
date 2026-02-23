import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage.js';

export class BoardPage extends BasePage {
  // The 5 layout toggle icon buttons sit in the toolbar after the breadcrumb.
  // Board view is the 2nd icon button (index 1) in the layout group.
  // These are icon-only buttons without text/aria-labels.
  // We locate them by the toolbar container between breadcrumb and action buttons.

  constructor(page: Page) {
    super(page);
  }

  /**
   * Get the layout toggle button by its zero-based index.
   * Order: 0=List, 1=Board, 2=Calendar, 3=Spreadsheet, 4=Gantt
   *
   * The 5 layout buttons are in a group near the "Display" button.
   * Each button is wrapped so direct-child XPath won't work.
   * We use ancestor axis to find the toolbar container (≥ 5 children),
   * then target the first child (layout group wrapper) and its buttons.
   */
  private getLayoutButton(index: number): Locator {
    const displayBtn = this.page.locator('button:has-text("Display"):visible');
    return displayBtn
      .locator('xpath=ancestor::*[count(*) >= 5][1]/*[1]')
      .locator('button')
      .nth(index);
  }

  async switchToBoardView(): Promise<void> {
    this.log.info('Switching to board view');
    const boardBtn = this.getLayoutButton(1);
    await boardBtn.waitFor({ state: 'visible', timeout: 10_000 });
    await boardBtn.click();
    // Wait for at least one Kanban column status header to appear
    await this.page
      .locator('main')
      .getByText(/^(Backlog|Todo|In Progress|Done|Cancelled)$/)
      .first()
      .waitFor({ state: 'visible', timeout: 15_000 });
  }

  /**
   * Get a column header text element by its status name.
   * Used as a positional reference for drag targets.
   */
  getColumnHeader(statusName: string): Locator {
    return this.page
      .locator('main')
      .getByText(new RegExp(`^${statusName}$`))
      .first();
  }

  /**
   * Get a specific issue card on the board by its title text.
   */
  getIssueCard(issueTitle: string): Locator {
    return this.page.locator(`main`).locator(`text="${issueTitle}"`).first();
  }

  /**
   * Scroll a board column until a specific issue card becomes visible.
   * Plane uses lazy loading / virtual scroll so cards at the bottom of a
   * column may not be in the DOM until the column is scrolled.
   */
  async scrollToIssueCard(issueTitle: string, columnStatus: string): Promise<void> {
    const card = this.getIssueCard(issueTitle);
    const columnHeader = this.getColumnHeader(columnStatus);
    const headerBox = (await columnHeader.boundingBox())!;

    // Position mouse inside the column area (below the header)
    const colX = headerBox.x + headerBox.width / 2;
    const colY = headerBox.y + headerBox.height + 100;

    for (let attempt = 0; attempt < 15; attempt++) {
      if (await card.isVisible().catch(() => false)) {
        this.log.info({ issueTitle, attempt }, 'Card found after scrolling');
        return;
      }
      await this.page.mouse.move(colX, colY);
      await this.page.mouse.wheel(0, 300);
      await this.page.waitForTimeout(300);
    }
    this.log.warn({ issueTitle, columnStatus }, 'Card not found after scrolling');
  }

  /**
   * Drag an issue card to a target column using mouse events.
   * Plane uses @hello-pangea/dnd which needs pointer events, not HTML5 drag events.
   */
  async dragIssueToColumn(issueTitle: string, targetColumnStatus: string): Promise<void> {
    this.log.info({ issueTitle, targetColumnStatus }, 'Dragging issue to column');

    const sourceCard = this.getIssueCard(issueTitle);
    const targetHeader = this.getColumnHeader(targetColumnStatus);

    await sourceCard.waitFor({ state: 'visible', timeout: 10_000 });
    await targetHeader.waitFor({ state: 'visible', timeout: 10_000 });

    await sourceCard.scrollIntoViewIfNeeded();

    const sourceBox = (await sourceCard.boundingBox())!;
    const headerBox = (await targetHeader.boundingBox())!;

    const startX = sourceBox.x + sourceBox.width / 2;
    const startY = sourceBox.y + sourceBox.height / 2;
    // Drop below the target column header into the issue list area
    const endX = headerBox.x + headerBox.width / 2;
    const endY = headerBox.y + headerBox.height + 80;

    // Mouse-based drag for @hello-pangea/dnd compatibility
    await this.page.mouse.move(startX, startY);
    await this.page.mouse.down();
    // Small initial move to trigger drag detection
    await this.page.mouse.move(startX + 10, startY, { steps: 5 });
    await this.page.waitForTimeout(200);
    // Move to target column
    await this.page.mouse.move(endX, endY, { steps: 20 });
    await this.page.waitForTimeout(200);
    await this.page.mouse.up();

    // Wait for the state update to propagate
    await this.page.waitForTimeout(1000);
  }

  /**
   * Check if an issue card is visible anywhere on the board.
   */
  async isIssueCardVisible(issueTitle: string): Promise<boolean> {
    return this.getIssueCard(issueTitle).isVisible();
  }

  async isBoardVisible(): Promise<boolean> {
    // Board view has horizontal columns. Check for multiple status group headers.
    return this.page.locator('main').locator('div.flex').first().isVisible();
  }
}
