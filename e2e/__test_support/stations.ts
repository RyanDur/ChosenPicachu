import type {Locator, Page} from '@playwright/test';

export const courseStations = (page: Page) => ({
  smallerStoryLink: (station: string): Locator =>
    page.getByRole('list', {name: 'the smaller stories'}).getByRole('link', {name: station}).first(),
  dialLink: page.getByRole('list', {name: 'the stations'}).getByRole('link', {name: 'dial', exact: true}).first(),
  station: (headedBy: string): Locator =>
    page.getByRole('list', {name: 'the stations'}).getByRole('listitem').filter({has: page.getByRole('heading', {name: headedBy})}).first()
});
