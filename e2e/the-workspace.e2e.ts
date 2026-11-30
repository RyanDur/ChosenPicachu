import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {chartsPage, siteFrame} from './__test_support';

test('a reader types a desk into the address bar and the workspace opens on it', async ({page}) => {
  await page.goto('demos/charts/the-workspace/?charts=pressure,pie');
  await siteFrame(page).hydrated();

  await expect(chartsPage(page).verdict).toHaveText('2 charts on the desk: Pressure, Pie.');
});

test('a reader tries the messy desk, reads what was left out, and goes back to their own desk', async ({page}) => {
  await page.goto('demos/charts/the-workspace/?charts=candles,price');
  await siteFrame(page).hydrated();

  await chartsPage(page).messyDesk.click();

  await expect(page).toHaveURL(/the-workspace\/\?charts=pie,bogus,pie,candles:day$/);
  await expect(chartsPage(page).verdict).toHaveText('2 charts on the desk: Pie, Candles.');
  await expect(chartsPage(page).leftOut).toContainText('“bogus” isn’t a chart.');

  await page.goBack();

  await expect(page).toHaveURL(/the-workspace\/\?charts=candles,price$/);
  await expect(chartsPage(page).verdict).toHaveText('2 charts on the desk: Candles, Price line.');
});
