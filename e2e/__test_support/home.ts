import type {Locator, Page} from '@playwright/test';

export const homePage = (page: Page) => ({
  door: (name: string): Locator => page.getByRole('main').getByRole('link', {name, exact: true})
});
