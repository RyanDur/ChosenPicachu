import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {busyMachine, chartsPage, partFoot, pillSwitch, siteFrame} from './__test_support';

test('a reader on a busy machine follows the buckets part’s foot on to the workspace while trades still arrive, and the workspace is drawn as the address changes', {tag: '@webkit'}, async ({page}) => {
  await busyMachine(page);
  await page.goto('demos/charts/group-trades-into-buckets/');
  await siteFrame(page).hydrated();

  await partFoot(page).link('Next: 5. The workspace').click();

  await expect(page).toHaveURL(/demos\/charts\/the-workspace\/$/);
  await expect(chartsPage(page).region('The workspace')).toContainText('Charts · part 5 of 5', {timeout: 3000});
});

test('a reader opens the candles doorway on the workspace onto the first part building candles, and comes back to the desk they left', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  await page.goto('demos/charts/the-workspace/?demos-charts=candles,price');
  await siteFrame(page).hydrated();

  await chartsPage(page).doorway('Candles').click();
  await expect(page).toHaveURL(/demos\/charts\/\?demos-charts=candles,price&demos-builds=candles$/);
  await siteFrame(page).hydrated();
  expect(await pillSwitch(page, 'The chart this tutorial builds').chosen()).toBe('candles');
  await page.goBack();

  await expect(page).toHaveURL(/demos\/charts\/the-workspace\/\?demos-charts=candles,price$/);
  await expect(chartsPage(page).doorway('Candles')).toBeAttached();
  await expect(chartsPage(page).doorway('Price line')).toBeAttached();
  await expect(chartsPage(page).doorway('Pressure')).not.toBeAttached();
});
