import type {Locator, Page} from '@playwright/test';

const log = (page: Page, opponent: string): Locator => page.getByRole('log', {name: `Chat with ${opponent}`});

const lines = (page: Page, opponent: string): Locator => log(page, opponent).getByRole('listitem');

const message = (page: Page): Locator => page.getByRole('textbox', {name: 'Your message'});

export const gameChat = {
  linesWith: lines,
  firstLine: (page: Page, opponent: string): Locator => lines(page, opponent).first(),
  newestLine: (page: Page, opponent: string): Locator => lines(page, opponent).last(),
  message,
  heading: (page: Page): Locator => page.getByRole('heading', {name: 'Chat', exact: true}),
  nothingSaidYet: (page: Page, opponent: string): Locator => log(page, opponent).getByText('Nothing said yet.', {exact: true}),
  types: async (page: Page, words: string): Promise<void> => {
    await message(page).click();
    await message(page).fill(words);
  },
  sends: (page: Page): Promise<void> => page.getByRole('button', {name: 'Send', exact: true}).click(),
  pressesEnter: (page: Page): Promise<void> => message(page).press('Enter'),
  scrollsBack: async (page: Page, opponent: string): Promise<void> => {
    await log(page, opponent).focus();
    await log(page, opponent).press('Home');
  }
};
