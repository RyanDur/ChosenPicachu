import {setTimeout} from 'node:timers/promises';
import type {Locator, Page} from '@playwright/test';

export const siteFrame = (page: Page) => {
  const nav = page.getByRole('navigation', {name: 'site', includeHidden: true});
  const title = page.getByRole('heading', {level: 1});
  const rail = page.getByRole('region', {name: 'pages and feedback', exact: true});
  const railLink = (name: string) => nav.getByRole('link', {name, exact: true});
  return {
    nav,
    pageWords: page.getByRole('main'),
    title,
    header: page.getByRole('banner'),
    railLink,
    pageLinks: nav.getByRole('link'),
    linkInTheClosedMenu: (name: string): Locator => nav.getByRole('link', {name, exact: true, includeHidden: true}),
    navInTheRail: rail.getByRole('navigation', {name: 'site', exact: true}),
    feedbackInTheRail: rail.getByRole('button', {name: 'Feedback', exact: true}),
    menuInTheRail: rail.getByRole('button', {name: 'Menu', exact: true}),
    opensInANewTab: async (name: string): Promise<Page> => {
      const opened = page.context().waitForEvent('page');
      await railLink(name).click({modifiers: ['ControlOrMeta']});
      return opened;
    },
    readyPart: (role: Parameters<Page['getByRole']>[0]): Locator => page.getByRole(role).first(),
    home: nav.getByRole('link', {name: 'Home', exact: true}),
    menu: page.getByRole('button', {name: 'Menu', exact: true}),
    feedback: page.getByRole('button', {name: 'Feedback', exact: true, includeHidden: true}),
    // the page does nothing until its style sheet is in, so only time can say the sheet was late
    styleSheetArrivesLate: async (): Promise<void> => {
      await page.route('**/*.css', async route => {
        await setTimeout(1000);
        await route.continue();
      });
    },
    hydrated: (): Promise<void> => page.getByRole('dialog', {name: 'Feedback', includeHidden: true}).waitFor({state: 'attached'})
  };
};
