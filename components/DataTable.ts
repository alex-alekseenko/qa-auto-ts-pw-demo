import { Locator } from '@playwright/test';

export class DataTable {
  constructor(private readonly root: Locator) {}

  async getRowCount(): Promise<number> {
    return this.root.getByRole('row').count();
  }

  getRow(index: number): Locator {
    return this.root.getByRole('row').nth(index);
  }

  getCellByColumnName(row: Locator, columnName: string): Locator {
    return row.getByRole('cell', { name: columnName });
  }

  async findRowByText(text: string): Promise<Locator> {
    return this.root.getByRole('row').filter({ hasText: text });
  }
}
