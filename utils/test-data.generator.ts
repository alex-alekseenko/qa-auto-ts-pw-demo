import { uniqueTimestamp } from './date.utils.js';
import type { ProjectData, IssueData } from '../types/test-data.types.js';

export function generateProjectData(overrides: Partial<ProjectData> = {}): ProjectData {
  const ts = uniqueTimestamp();
  return {
    name: `Test Project ${ts}`,
    identifier: `TP${ts.slice(-6)}`,
    description: 'Automated test project',
    network: 'private',
    ...overrides,
  };
}

export function generateIssueData(overrides: Partial<IssueData> = {}): IssueData {
  const ts = uniqueTimestamp();
  return {
    title: `Test Issue ${ts}`,
    description: 'Created by automated test',
    priority: 'medium',
    ...overrides,
  };
}
