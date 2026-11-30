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

test('a reader who just arrived has no earlier address to go back to', async ({page}) => {
  await page.goto('demos/charts/the-workspace/?charts=candles,price');
  await siteFrame(page).hydrated();

  await expect(chartsPage(page).backLine).toHaveText('Back: no earlier address yet. Change the desk, then press Back.');
});

test('a reader reads the link to their desk, and it is the address they are on', async ({page}) => {
  await page.goto('demos/charts/the-workspace/?charts=pie,candles');
  await siteFrame(page).hydrated();

  await expect(chartsPage(page).linkToThisDesk).toHaveText(page.url());
});

test('a reader who changed the desk once has one earlier address to go back to', async ({page}) => {
  await page.goto('demos/charts/the-workspace/?charts=candles,price');
  await siteFrame(page).hydrated();

  await chartsPage(page).messyDesk.click();

  await expect(chartsPage(page).backLine).toHaveText('Back: 1 earlier address to go back to. An add, a removal and '
    + 'a move with the arrow keys each leave one. A drag leaves none.');
});

test('a reader who changed the desk twice has two earlier addresses to go back to', async ({page}) => {
  await page.goto('demos/charts/the-workspace/?charts=candles,price');
  await siteFrame(page).hydrated();

  await chartsPage(page).messyDesk.click();
  await chartsPage(page).adder.click();
  await chartsPage(page).chartToAdd('Pressure').click();

  await expect(chartsPage(page).backLine).toHaveText('Back: 2 earlier addresses to go back to. An add, a removal and '
    + 'a move with the arrow keys each leave one. A drag leaves none.');
});
