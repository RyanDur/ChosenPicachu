import type {Locator, Page} from '@playwright/test';
import {playerSeat} from './playerSeat';
import {siteFrame} from './site';
import {standInFriends} from './standInFriends';

const pages = (page: Page): Locator => page.getByRole('navigation', {name: 'Pages of your list'});

const tab = (page: Page, name: string): Locator =>
  page.getByRole('navigation', {name: 'Chess club'}).getByRole('link', {name});

export const friendsTab = {
  tab,
  opensSignedIn: async (page: Page): Promise<void> => {
    await page.goto(standInFriends.address);
    await siteFrame(page).hydrated();
    await playerSeat.signsIn(page);
  },
  list: (page: Page): Locator => page.getByRole('table', {name: 'Who you follow'}),
  row: (page: Page, name: string): Locator =>
    page.getByRole('table', {name: 'Who you follow'}).getByRole('row').filter({hasText: name}),
  turn: (page: Page, name: string): Locator => pages(page).getByRole('link', {name}),
  field: (page: Page): Locator => page.getByRole('searchbox', {name: 'Search your list and Lichess'}),
  follow: (page: Page, name: string): Locator => page.getByRole('button', {name: `Follow ${name}`}),
  approval: (page: Page): Locator => page.getByRole('button', {name: 'Continue with Lichess'})
};
