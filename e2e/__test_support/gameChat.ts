import type {Locator, Page} from '@playwright/test';

export const gameChat = {
  linesWith: (page: Page, opponent: string): Locator =>
    page.getByRole('log', {name: `Chat with ${opponent}`}).getByRole('listitem')
};
