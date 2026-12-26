import type {Locator, Page} from '@playwright/test';
import {siteFrame} from './site';

export const demosPage = (page: Page) => {
  const tab = (name: string): Locator =>
    page.getByRole('navigation', {name: 'demos', exact: true}).getByRole('link', {name, exact: true});
  return {
    tab,
    titleOf: (name: string): Locator => page.getByRole('heading', {level: 1, name: `Demos ${name}`, exact: true}),
    opensTheTablesFromTheRail: async (): Promise<void> => {
      await siteFrame(page).railLink('Demos').click();
      await tab('Tables').click();
    }
  };
};
