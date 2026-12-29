import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {accordions, siteBars, siteFrame} from './__test_support';

test('a reader who follows a part’s heading from the parts panel finds the heading in view, clear of the site’s bars', {tag: ['@phoneSideways', '@iPhone', '@iPadUpright', '@desktop', '@firefox', '@webkit']}, async ({page}) => {
  const heading = accordions.tab(page).partTitle('An accordion in HTML alone');
  await page.goto('demos/accordions/');
  await siteFrame(page).hydrated();

  await accordions.tab(page).partLink('An accordion in HTML alone').click();

  await expect(heading).toBeInViewport();
  await expect.poll(() => siteBars(page).cover(heading)).toBe(false);
});
