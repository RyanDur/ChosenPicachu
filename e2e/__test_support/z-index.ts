import type {Locator, Page} from '@playwright/test';
import {maybe, not} from '@ryandur/sand';
import {partFoot} from './part-foot';
import {assertionPatience} from './patience';
import {siteFrame} from './site';

export const zIndexTab = (page: Page) => {
  const partsNavigation = page.getByRole('navigation', {name: 'Parts', exact: true});
  const raiser = page.getByRole('region', {name: 'build the banners yourself', exact: true})
    .getByRole('button', {name: 'Raise a banner', exact: true});
  const alert = page.getByRole('alert');
  const banners = alert.getByRole('listitem');
  return {
    partLink: (name: string): Locator => partsNavigation.getByRole('link', {name, exact: true}),
    partTitle: (name: string): Locator => page.getByRole('heading', {level: 2, name, exact: true}),
    saysPart: (part: number): Locator => page.getByText(`Z-index · part ${part} of 8`, {exact: true}),
    exhibit: (name: string): Locator => page.getByRole('region', {name, exact: true}),
    followsTheFoot: (name: string): Promise<void> =>
      partFoot(page).link(name).click(),
    raiser,
    raisesABanner: (): Promise<void> => raiser.click(),
    opensTheStory: async (story: string): Promise<Locator> => {
      await siteFrame(page).hydrated();
      const group = page.getByRole('group', {name: story, exact: true});
      const steps = group.getByRole('list', {name: 'the steps', exact: true}).first();
      const standsOpen = maybe(await group.getAttribute('open')).map(() => true).orElse(false);
      if (not(standsOpen)) await group.getByText(story, {exact: true}).first().click();
      await steps.waitFor({timeout: assertionPatience});
      return group;
    },
    banners,
    dismissals: alert.getByRole('button', {name: /^dismiss/}),
    newestBanner: (): Locator => banners.last()
  };
};
