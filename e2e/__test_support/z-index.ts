import type {Locator, Page} from '@playwright/test';
import {partFoot} from './part-foot';
import {assertionPatience} from './patience';
import {siteFrame} from './site';

export const zIndexTab = (page: Page) => {
  const partsNavigation = page.getByRole('navigation', {name: 'Parts', exact: true});
  const raiser = page.getByRole('region', {name: 'build the banners yourself', exact: true})
    .getByRole('button', {name: 'Raise a banner', exact: true});
  const alert = page.getByRole('alert');
  const banners = alert.getByRole('listitem');
  const partLink = (name: string): Locator => partsNavigation.getByRole('link', {name, exact: true});
  const storyNamed = (name: string): Locator => page.getByRole('group', {name, exact: true});
  return {
    partLink,
    // after content above the view changes size, WebKit can hold its scroll-anchoring correction until the next mouse
    // hit-test, so the page moves under a press and the click goes to the list around the link; a key press is not
    // hit-tested
    followsThePartLinkByKeyboard: (name: string): Promise<void> => partLink(name).press('Enter'),
    partTitle: (name: string): Locator => page.getByRole('heading', {level: 2, name, exact: true}),
    saysPart: (part: number): Locator => page.getByText(`Z-index · part ${part} of 8`, {exact: true}),
    exhibit: (name: string): Locator => page.getByRole('region', {name, exact: true}),
    followsTheFoot: (name: string): Promise<void> =>
      partFoot(page).link(name).click(),
    raiser,
    raisesABanner: (): Promise<void> => raiser.click(),
    storyNamed,
    stepIn: (story: string, step: string): Locator => storyNamed(story).getByRole('listitem')
      .filter({has: page.getByRole('heading', {name: step, exact: true})}).first(),
    opensTheStory: async (story: string): Promise<Locator> => {
      await siteFrame(page).hydrated();
      const group = storyNamed(story);
      const steps = group.getByRole('list', {name: 'the steps', exact: true}).first();
      await group.getByText(story, {exact: true}).first().click();
      await steps.waitFor({timeout: assertionPatience});
      return group;
    },
    banners,
    dismissals: alert.getByRole('button', {name: /^dismiss/}),
    newestBanner: (): Locator => banners.last()
  };
};
