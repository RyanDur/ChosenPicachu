import type {Locator, Page} from '@playwright/test';
import {siteFrame} from './site';

const storyAt = (page: Page, position: number): Locator =>
  page.getByRole('group').filter({has: page.getByText(/^so that /)}).nth(position);

export const tablesDemo = (page: Page) => ({
  tutorials: {
    title: (name: string): Locator => page.getByRole('heading', {level: 2, name, exact: true}),
    firstStory: page.getByRole('region', {name: /yourself$/}).getByRole('group').first()
  },
  partLink: (name: string): Locator =>
    page.getByRole('navigation', {name: 'Parts', exact: true}).getByRole('link', {name, exact: true}),
  partLinks: page.getByRole('navigation', {name: 'Parts', exact: true}).getByRole('link'),
  partsUnder: (heading: string): Locator =>
    page.getByRole('navigation', {name: 'Parts', exact: true}).getByRole('list', {name: heading, exact: true}).getByRole('link'),
  controls: page.getByRole('region', {name: 'table controls'}),
  howIBuiltItInTheFirstStory: async (): Promise<Locator> => {
    await siteFrame(page).hydrated();
    return storyAt(page, 0).getByRole('group', {name: 'how I built it'});
  }
});
