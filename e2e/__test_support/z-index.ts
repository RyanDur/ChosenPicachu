import {expect, type Locator, type Page} from '@playwright/test';
import {not} from '@ryandur/sand';
import {partFoot} from './part-foot';
import {siteFrame} from './site';

export const zIndexTab = (page: Page) => {
  const partsNavigation = page.getByRole('navigation', {name: 'Parts', exact: true});
  const raiser = page.getByRole('region', {name: 'build the banners yourself', exact: true})
    .getByRole('button', {name: 'Raise a banner', exact: true});
  const banners = page.getByRole('alert').getByRole('listitem');
  return {
    partLink: (name: string): Locator => partsNavigation.getByRole('link', {name, exact: true}),
    partTitle: (name: string): Locator => page.getByRole('heading', {level: 2, name, exact: true}),
    followsTheFoot: (name: string): Promise<void> =>
      partFoot(page).link(name).click(),
    raiser,
    raisesABanner: (): Promise<void> => raiser.click(),
    opensTheStory: async (story: string): Promise<Locator> => {
      await siteFrame(page).hydrated();
      const group = page.getByRole('group', {name: story, exact: true});
      if (not(await group.evaluate(details => details.hasAttribute('open')))) {
        await group.getByText(story, {exact: true}).first().click();
      }
      await expect(group).toHaveAttribute('open');
      return group;
    },
    banners,
    newestBanner: (): Locator => banners.last()
  };
};
