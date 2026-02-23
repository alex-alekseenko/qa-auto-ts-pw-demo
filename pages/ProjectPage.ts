import { Page } from '@playwright/test';
import { BasePage } from './BasePage.js';

export class ProjectPage extends BasePage {
  // Sidebar "Projects" link (navigates to /projects/ page)
  private readonly projectsLink = this.page
    .locator('aside a[href*="/projects/"]:has-text("Projects")')
    .first();

  // Create project button in sidebar (icon button with aria-label)
  private readonly createProjectButton = this.page
    .locator(
      'button[aria-label="Create new project"], button[data-ph-element="sidebar_create_project_tooltip"]'
    )
    .first();

  // Project creation dialog inputs
  private readonly projectNameInput = this.page
    .locator(
      'div[role="dialog"] input[name="name"], div[role="dialog"] input[placeholder*="project" i]'
    )
    .first();
  private readonly projectIdentifierInput = this.page
    .locator('div[role="dialog"] input[name="identifier"]')
    .first();
  private readonly projectDescriptionInput = this.page
    .locator(
      'div[role="dialog"] textarea[name="description"], div[role="dialog"] .tiptap.ProseMirror[contenteditable="true"]'
    )
    .first();
  private readonly submitProjectButton = this.page
    .locator(
      'div[role="dialog"] button:has-text("Create"), div[role="dialog"] button[type="submit"]'
    )
    .last();

  // Sidebar project items
  private readonly sidebarProjectItems = this.page.locator(
    'aside div[class*="project-item"] a[href*="/projects/"]'
  );

  constructor(page: Page) {
    super(page);
  }

  async goto(): Promise<void> {
    await this.navigate('/');
    await this.waitForUrl(/\/[\w-]+\//);
    await this.waitForAppLoaded();
  }

  async navigateToProjects(): Promise<void> {
    this.log.info('Navigating to Projects');
    await this.projectsLink.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async openProjectFromSidebar(projectName: string): Promise<void> {
    this.log.info({ projectName }, 'Opening project from sidebar');
    const projectItem = this.page
      .locator('aside a[href*="/projects/"][href*="/issues"]')
      .filter({ hasText: projectName })
      .first();
    await projectItem.waitFor({ state: 'visible', timeout: 10_000 });
    await projectItem.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async clickCreateProject(): Promise<void> {
    this.log.info('Clicking create project button');
    await this.createProjectButton.click();
    await this.projectNameInput.waitFor({ state: 'visible', timeout: 10_000 });
  }

  async fillProjectName(name: string): Promise<void> {
    await this.projectNameInput.fill(name);
  }

  async fillProjectIdentifier(identifier: string): Promise<void> {
    await this.projectIdentifierInput.clear();
    await this.projectIdentifierInput.fill(identifier);
  }

  async submitProject(): Promise<void> {
    this.log.info('Submitting project creation');
    await this.submitProjectButton.click();
    // Wait for dialog to close
    await this.projectNameInput.waitFor({ state: 'hidden', timeout: 10_000 });
  }

  async createProject(name: string, identifier: string, description?: string): Promise<void> {
    this.log.info({ name, identifier }, 'Creating project');
    await this.clickCreateProject();
    await this.fillProjectName(name);
    await this.fillProjectIdentifier(identifier);
    if (description) {
      await this.projectDescriptionInput.fill(description);
    }
    await this.submitProject();
  }

  async isProjectVisibleInSidebar(projectName: string): Promise<boolean> {
    return this.page.locator('aside').locator(`text="${projectName}"`).first().isVisible();
  }
}
