import type {Locator, Page} from '@playwright/test';

const message = (page: Page): Locator => page.getByRole('textbox', {name: 'Your message'});

export const gameChat = {
  linesWith: (page: Page, opponent: string): Locator =>
    page.getByRole('log', {name: `Chat with ${opponent}`}).getByRole('listitem'),
  message,
  types: async (page: Page, words: string): Promise<void> => {
    await message(page).click();
    await message(page).fill(words);
  },
  pressesEnter: (page: Page): Promise<void> => message(page).press('Enter')
};
