import type {Locator, Page} from '@playwright/test';
import {partFoot} from './partFoot';
import {siteFrame} from './siteFrame';

export const partsPanel = (page: Page) => ({
  openTab: async (address: string): Promise<void> => {
    await page.goto(address);
    await siteFrame(page).hydrated();
  },
  goToTablesTab: (): Promise<void> =>
    page.getByRole('navigation', {name: 'demos', exact: true}).getByRole('link', {name: 'Tables', exact: true}).click(),
  hide: async (): Promise<void> => {
    await page.getByRole('button', {name: 'Hide parts'}).click();
    await page.getByRole('button', {name: 'Show parts'}).waitFor();
  },
  hideByKeyboard: async (): Promise<void> => {
    await page.getByRole('button', {name: 'Hide parts', exact: true}).focus();
    await page.keyboard.press('Enter');
    await page.getByRole('button', {name: 'Show parts', exact: true}).waitFor();
  },
  show: async (): Promise<void> => {
    await page.getByRole('button', {name: 'Show parts'}).click();
    await page.getByRole('button', {name: 'Hide parts'}).waitFor();
  },
  goToNext: (): Promise<void> =>
    partFoot(page).followsNext(),
  navigation: page.getByRole('navigation', {name: 'Parts', exact: true}),
  offerToShow: page.getByRole('button', {name: 'Show parts'}),
  world: page.getByRole('group', {name: 'world'}),
  countInWords: page.getByText(/^Nine parts$/),
  headingTitled: (title: string): Locator => page.getByRole('heading', {level: 2, name: title, exact: true})
});
