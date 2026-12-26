import type {Locator, Page} from '@playwright/test';

export const siteFrame = (page: Page) => {
  const nav = page.getByRole('navigation', {name: 'site', includeHidden: true});
  const title = page.getByRole('heading', {level: 1});
  const railLink = (name: string) => nav.getByRole('link', {name, exact: true});
  return {
    nav,
    pageWords: page.getByRole('main'),
    title,
    railLink,
    pageLinks: nav.getByRole('link'),
    linkInTheClosedMenu: (name: string): Locator => nav.getByRole('link', {name, exact: true, includeHidden: true}),
    navInTheRail: page.getByRole('region', {name: 'pages and feedback', exact: true})
      .getByRole('navigation', {name: 'site', exact: true}),
    opensInANewTab: async (name: string): Promise<Page> => {
      const opened = page.context().waitForEvent('page');
      await railLink(name).click({modifiers: ['ControlOrMeta']});
      return opened;
    },
    readyPart: (role: Parameters<Page['getByRole']>[0]): Locator => page.getByRole(role).first(),
    home: nav.getByRole('link', {name: 'Home', exact: true}),
    menu: page.getByRole('button', {name: 'Menu', exact: true}),
    feedback: page.getByRole('button', {name: 'Feedback', exact: true, includeHidden: true}),
    hydrated: (): Promise<void> => page.getByRole('dialog', {name: 'Feedback', includeHidden: true}).waitFor({state: 'attached'})
  };
};
