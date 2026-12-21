import type {Page} from '@playwright/test';

export const dialRow = (page: Page, name: string) => {
  const pills = page.getByRole('group', {name, exact: true}).last();
  const row = page.getByRole('listitem').filter({has: pills}).last();
  return {row, reading: row.getByRole('status'), shownName: row.getByText(name, {exact: true}).filter({visible: true}).first()};
};
