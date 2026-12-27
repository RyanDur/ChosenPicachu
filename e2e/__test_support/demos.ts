import type {Locator, Page} from '@playwright/test';
import {siteFrame} from './site';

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
    listingHeading: (heading: string): Locator =>
      page.getByRole('figure', {name: heading, exact: true}).getByText(heading, {exact: true}),
    noteUnderItsCode: (opening: RegExp): Locator => page.getByRole('list').getByText(opening),
    fileOnGitHub: (path: string): Locator => page.getByRole('link', {name: `${path} on GitHub`, exact: true}),
    linkIn: (sectionName: string, name: string): Locator => section(sectionName).getByRole('link', {name, exact: true}),
    titleOf: (name: string): Locator => page.getByRole('heading', {level: 1, name: `Demos ${name}`, exact: true}),
    opensTheTablesFromTheRail: async (): Promise<void> => {
      await siteFrame(page).railLink('Demos').click();
      await tab('Tables').click();
    }
  };
};
