import type {Locator, Page} from '@playwright/test';

export const demosPage = (page: Page) => {
  const tabs = page.getByRole('navigation', {name: 'demos', exact: true});
  const tab = (name: string): Locator => tabs.getByRole('link', {name, exact: true});
  const section = (name: string): Locator => page.getByRole('region', {name, exact: true});
  return {
    tabs,
    tab,
    tabShown: (name: string): Locator => tab(name).filter({visible: true}),
    nextTab: (name: string): Locator => tabs.getByRole('link', {name: `Next tab: ${name}`}),
    previousTab: (name: string): Locator => tabs.getByRole('link', {name: `Previous tab: ${name}`}),
    partTitle: (name: string): Locator => page.getByRole('heading', {level: 2, name, exact: true}),
    section,
    whatTheTabShows: (name: string): Locator => section(name).first(),
    titleOf: (name: string): Locator => page.getByRole('heading', {level: 1, name: `Demos ${name}`, exact: true})
  };
};
