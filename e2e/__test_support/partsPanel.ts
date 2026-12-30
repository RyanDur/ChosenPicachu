import type {Locator, Page} from '@playwright/test';
import {partFoot} from './partFoot';
import {siteFrame} from './siteFrame';

export const partsPanel = (page: Page) => ({
  openTab: async (address: string): Promise<void> => {
    await page.goto(address);
    await siteFrame(page).hydrated();
  },
  goToTab: (): Promise<void> =>
    page.getByRole('navigation', {name: 'demos', exact: true}).getByRole('link', {name: 'Tables', exact: true}).click(),
  hideParts: async (): Promise<void> => {
    await page.getByRole('button', {name: 'Hide parts'}).click();
    await page.getByRole('button', {name: 'Show parts'}).waitFor();
  },
  hidePartsByKey: async (): Promise<void> => {
    await page.getByRole('button', {name: 'Hide parts', exact: true}).focus();
    await page.keyboard.press('Enter');
    await page.getByRole('button', {name: 'Show parts', exact: true}).waitFor();
  },
  revealParts: async (): Promise<void> => {
    await page.getByRole('button', {name: 'Show parts'}).click();
    await page.getByRole('button', {name: 'Hide parts'}).waitFor();
  },
  goToNextPart: (): Promise<void> =>
    partFoot(page).followsNext(),
  parts: page.getByRole('navigation', {name: 'Parts', exact: true}),
  showParts: page.getByRole('button', {name: 'Show parts'}),
  world: page.getByRole('group', {name: 'world'}),
  partsCount: page.getByText(/^Nine parts$/),
  partTitled: (title: string): Locator => page.getByRole('heading', {level: 2, name: title, exact: true})
});
