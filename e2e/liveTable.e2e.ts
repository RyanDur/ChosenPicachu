import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {liveTables, market, siteFrame} from './__test_support';

test('a reader of the live table in Vanilla reads under it how many trades the store holds', {tag: '@webkit'}, async ({page}) => {
  await market(page).answers();
  await market(page).keepsItsFeedQuiet();
  await page.goto('demos/tables/the-live-table-and-the-store/?demos-world=vanilla');
  await siteFrame(page).hydrated();

  await expect(liveTables.part(page).saysUnderTheTable(/^2 trades held\. The last write changed \d+ of 30 cells\.$/)).toBeVisible();
});

test('a reader of the live table in Vanilla reads above it what the store holds, on the path of a trade', async ({page}) => {
  await market(page).answers();
  await market(page).keepsItsFeedQuiet();
  await page.goto('demos/tables/the-live-table-and-the-store/?demos-world=vanilla');
  await siteFrame(page).hydrated();

  await expect(liveTables.part(page).stepOnThePath('3 · the store')).toHaveText(/2 trades in the last hour/);
});

test('a reader of the live table in Vanilla reads on the path of a trade that a delivery arrived', async ({page}) => {
  await page.goto('demos/tables/the-live-table-and-the-store/?demos-world=vanilla');
  await siteFrame(page).hydrated();

  await expect(liveTables.part(page).newsOnTheStep('2 · an action')).toHaveText(/^tradesArrived: /);
});
