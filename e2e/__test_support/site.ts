import type {Locator, Page} from '@playwright/test';

export const siteFrame = (page: Page) => {
  const nav = page.getByRole('navigation', {name: 'site', includeHidden: true});
  const title = page.getByRole('heading', {level: 1});
  const railLink = (name: string) => nav.getByRole('link', {name, exact: true, includeHidden: true});
  return {
    nav,
    title,
    railLink,
    listenToTheRailLink: (name: string): Promise<void> => railLink(name).evaluate((link, key) => {
      const said: string[] = [];
      const listen = (): void => void said.push(link.getAttribute('href') ?? '');
      listen();
      new MutationObserver(listen).observe(link, {attributes: true, attributeFilter: ['href']});
      Reflect.set(globalThis, key, said);
    }, `railLinkSaid ${name}`),
    whatTheRailLinkSaid: (name: string): Promise<unknown[]> => page.evaluate(key => {
      const said: unknown = Reflect.get(globalThis, key);
      return Array.isArray(said) ? said : [];
    }, `railLinkSaid ${name}`),
    readyPart: (role: Parameters<Page['getByRole']>[0]): Locator => page.getByRole(role).first(),
    home: nav.getByRole('link', {name: 'Home', exact: true}),
    menu: page.getByRole('button', {name: 'Menu', exact: true}),
    feedback: page.getByRole('button', {name: 'Feedback', exact: true, includeHidden: true}),
    hydrated: (): Promise<void> => page.getByRole('dialog', {name: 'Feedback', includeHidden: true}).waitFor({state: 'attached'})
  };
};
