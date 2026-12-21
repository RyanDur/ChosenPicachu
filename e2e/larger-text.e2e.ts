import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {readersText, siteFrame} from './__test_support';

const pages = ['Record', 'Practice', 'Demos', 'Users', 'Gallery', 'Games'];

test('a reader whose browser text is half again as large reaches every page of the site on an upright tablet', {tag: '@iPadUpright'}, async ({page, browserName}) => {
  test.skip(browserName !== 'chromium', 'only Chromium\'s DevTools protocol sets the browser\'s own text size');
  const site = siteFrame(page);
  await readersText.isSetTo(page, 24);
  await page.goto('');

  for (const name of pages) {
    await site.hydrated();
    await expect(site.menu).toBeVisible();
    await site.menu.tap();
    await site.railLink(name).tap();
    await expect(page).toHaveURL(new RegExp(`/${name.toLowerCase()}/`));
  }

  await site.menu.tap();
  await site.home.tap();
  await expect(page).toHaveURL(/\/ChosenPicachu\/(\?|$)/);
});
