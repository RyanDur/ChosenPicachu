import type {Locator, Page} from '@playwright/test';
import {siteFrame} from './site';

const storyAt = (page: Page, position: number): Locator =>
  page.getByRole('group').filter({has: page.getByText(/^so that /)}).nth(position);

export const tablesDemo = (page: Page) => ({
  tutorials: {
    title: (name: string): Locator => page.getByRole('heading', {level: 2, name, exact: true}),
    firstStory: page.getByRole('region', {name: /^build it yourself: /}).getByRole('group').first()
  },
  partLink: (name: string): Locator =>
    page.getByRole('navigation', {name: 'Parts', exact: true}).getByRole('link', {name, exact: true}),
  howIBuiltItInTheFirstStoryOpened: async (): Promise<Locator> => {
    await siteFrame(page).hydrated();
    const story = storyAt(page, 0);
    await story.getByRole('heading').first().tap();
    return story.getByRole('group', {name: 'how I built it'});
  }
});
