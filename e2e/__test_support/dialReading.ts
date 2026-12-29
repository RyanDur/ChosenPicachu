import type {Locator, Page} from '@playwright/test';

export const dialReading = (page: Page, name: string): Locator => {
  const pills = page.getByRole('group', {name, exact: true}).last();
  return page.getByRole('listitem').filter({has: pills}).last().getByRole('status');
};
