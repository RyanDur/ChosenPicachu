import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {siteFrame} from './__test_support';

test.describe('a reader with script turned off', () => {
  test.use({javaScriptEnabled: false});

  test('follows the rail’s home link on a demo part to the home page, holding no place left', async ({page}) => {
    await page.goto('demos/tables/menu/');

    await siteFrame(page).railLink('Home').click();

    await expect(page).toHaveURL(/\/ChosenPicachu\/$/);
  });
});
