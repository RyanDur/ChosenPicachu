import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {readersText, siteFrame} from './__test_support';

test.use({
  launchOptions: [({browserName}, use) => use(readersText.setTo(24, browserName)), {scope: 'worker'}]
});

test.skip(({browserName}) => browserName === 'webkit', 'Playwright\'s WebKit has no way to set the browser\'s own text size');

const pages = ['Record', 'Practice', 'Demos', 'Users', 'Gallery', 'Games'];

test('a reader whose browser text is half again as large reaches every page of the site on an upright tablet', {tag: '@iPadUpright'}, async ({page}) => {
  const site = siteFrame(page);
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
