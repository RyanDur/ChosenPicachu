import type {Locator, Page} from '@playwright/test';

export const joinThePast = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'The past, then the live trades'});
  return {
    exhibit,
    minutes: (): Locator => exhibit.getByRole('list', {
      name: 'One box for each minute · light is fetched, dark is live, dashed is fetched and dropped by the join'
    }).getByRole('listitem')
  };
};
