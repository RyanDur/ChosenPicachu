import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {liveTables, standInMarket, siteFrame} from './__test_support';

test('a reader of the live table in Vanilla reads what the store holds, under the table and on the path of a trade above it', {tag: '@webkit'}, async ({page}) => {
  await standInMarket(page).answers();
  await standInMarket(page).keepsItsFeedQuiet();
  await page.goto('demos/tables/the-live-table-and-the-store/?demos-world=vanilla');
  await siteFrame(page).hydrated();
  const {saysUnderneath, stepOnPath} = liveTables.part(page);

  await expect(saysUnderneath(/^2 trades held\. The last write changed \d+ of 30 cells\.$/)).toBeVisible();
  await expect.soft(stepOnPath('3 · the store')).toHaveText(/2 trades in the last hour/);
});

test('a reader of the live table in Vanilla reads on the path of a trade that a delivery arrived', async ({page}) => {
  await page.goto('demos/tables/the-live-table-and-the-store/?demos-world=vanilla');
  await siteFrame(page).hydrated();

  await expect(liveTables.part(page).newsOnStep('2 · an action')).toHaveText(/^tradesArrived: /);
});
