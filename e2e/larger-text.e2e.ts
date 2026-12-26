import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {readersText, siteFrame} from './__test_support';
import {pages} from './pages';

test.use({
  launchOptions: [({browserName}, use) => use(readersText.setTo(24, browserName).orElse({})), {scope: 'worker'}]
});

test.skip(({browserName}) => browserName === 'webkit', readersText.webKitSkipReason);

for (const {name, path} of pages) {
  test(`a reader whose browser text is half again as large opens the menu on ${name} on an upright tablet and goes home`, {tag: '@iPadUpright'}, async ({page}) => {
    const site = siteFrame(page);
    await page.goto(path);
    await site.hydrated();

    await expect(site.menu).toBeVisible();
    await site.menu.tap();
    await site.home.tap();

    await expect(page).toHaveURL(/\/ChosenPicachu\/(\?|$)/);
  });
}
