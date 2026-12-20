import type {Locator, Page} from '@playwright/test';
import {playerSeat} from './playerSeat';
import {siteFrame} from './site';
import {standInFriends} from './standInFriends';

const pages = (page: Page): Locator => page.getByRole('navigation', {name: 'Pages of your list'});

const list = (page: Page): Locator => page.getByRole('table', {name: 'Who you follow'});

const tab = (page: Page, name: string): Locator =>
  page.getByRole('navigation', {name: 'Chess club'}).getByRole('link', {name});

export const friendsTab = {
  tab,
  opensSignedIn: async (page: Page): Promise<void> => {
    await page.goto(standInFriends.address);
    await siteFrame(page).hydrated();
    await playerSeat.signsIn(page);
  },
  list,
  row: (page: Page, name: string): Locator => list(page).getByRole('row').filter({hasText: name}),
  columns: (page: Page): Locator => list(page).getByRole('columnheader'),
  challenges: (page: Page): Locator => list(page).getByRole('link', {name: /^Challenge /}),
  doingNow: (page: Page): Locator => list(page).getByRole('cell').filter({hasText: /^(playing|online|offline)$/}),
  landing: (page: Page): Locator => page.getByRole('region', {name: 'Who you follow'}),
  firstName: (page: Page): Locator => list(page).getByRole('rowheader').first(),
  says: (page: Page, words: string): Locator => page.getByText(words),
  turn: (page: Page, name: string): Locator => pages(page).getByRole('link', {name}),
  field: (page: Page): Locator => page.getByRole('searchbox', {name: 'Search your list and Lichess'}),
  challenge: (page: Page, name: string): Locator => page.getByRole('link', {name: `Challenge ${name}`}),
  follow: (page: Page, name: string): Locator => page.getByRole('button', {name: `Follow ${name}`}),
  approval: (page: Page): Locator => page.getByRole('button', {name: 'Continue with Lichess'})
};
