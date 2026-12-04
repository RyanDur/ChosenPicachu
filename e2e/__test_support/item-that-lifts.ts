import type {Locator, Page} from '@playwright/test';

export const itemThatLifts = (page: Page) => ({
  item: (letter: string): Locator => page.getByRole('figure', {name: 'The window · press an item and pull'})
    .getByRole('listitem').filter({hasText: letter})
});
