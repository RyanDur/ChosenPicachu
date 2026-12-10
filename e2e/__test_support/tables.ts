import type {Locator, Page} from '@playwright/test';
import {siteFrame} from './site';

export const tablesDemo = (page: Page) => ({
  tutorials: {
    title: (name: string): Locator => page.getByRole('heading', {level: 2, name, exact: true}),
    theSteps: page.getByRole('region', {name: /^build it yourself: /})
      .getByRole('group', {name: 'The steps, one at a time', exact: true})
  },
  partLink: (name: string): Locator =>
    page.getByRole('navigation', {name: 'Parts', exact: true}).getByRole('link', {name, exact: true}),
  howIBuiltItInTheStepsOpened: async (): Promise<Locator> => {
    await siteFrame(page).hydrated();
    const theSteps = page.getByRole('group', {name: 'The steps, one at a time', exact: true});
    await theSteps.getByRole('heading', {name: 'The steps, one at a time', exact: true}).tap();
    return theSteps.getByRole('group', {name: 'how I built it'});
  }
});
