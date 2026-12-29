import {setTimeout} from 'node:timers/promises';
import {not} from '@ryandur/sand';
import type {Locator, Page} from '@playwright/test';
import {assertionPatience} from './patience';

export const siteFrame = (page: Page) => {
  const nav = page.getByRole('navigation', {name: 'site', includeHidden: true});
  const title = page.getByRole('heading', {level: 1});
  const railLink = (name: string) => nav.getByRole('link', {name, exact: true});
  const menu = page.getByRole('button', {name: 'Menu', exact: true});
  const feedbackDialog = page.getByRole('dialog', {name: 'Feedback', includeHidden: true});
  return {
    nav,
    pageWords: page.getByRole('main'),
    title,
    header: page.getByRole('banner'),
    railLink,
    pageLinks: nav.getByRole('link'),
    linkInTheClosedMenu: (name: string): Locator => nav.getByRole('link', {name, exact: true, includeHidden: true}),
    readyPart: (role: Parameters<Page['getByRole']>[0]): Locator => page.getByRole(role).first(),
    home: nav.getByRole('link', {name: 'Home', exact: true}),
    menu,
    bringsUpThePages: async (): Promise<void> => {
      if (not(await menu.isVisible())) return;
      await nav.waitFor({state: 'hidden', timeout: assertionPatience});
      await menu.click();
    },
    feedback: page.getByRole('button', {name: 'Feedback', exact: true, includeHidden: true}),
    // the page does nothing until its style sheet is in, so only time can say the sheet was late
    styleSheetArrivesLate: async (): Promise<void> => {
      await page.route('**/*.css', async route => {
        await setTimeout(1000);
        await route.continue();
      });
    },
    // the load event waits for every picture, so a reader can act on a hydrated page that hasn't loaded
    loadsOnceAsked: async (): Promise<() => void> => {
      const {promise: asked, resolve: ask} = Promise.withResolvers<void>();
      await page.route('**/late-picture.png', async route => {
        await asked;
        await route.abort();
      });
      await page.addInitScript(() => {
        new Image().src = 'late-picture.png';
      });
      return ask;
    },
    feedbackDialog,
    hydrated: (): Promise<void> => feedbackDialog.waitFor({state: 'attached'})
  };
};
