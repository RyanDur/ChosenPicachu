import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {busyMachine, chartsPage, demosPage, partFoot, pillSwitch, siteFrame} from './__test_support';

test('a desk reader follows Open a socket from the panel beside the first part to the Open a socket part', {tag: '@desktop'}, async ({page}) => {
  await page.goto('demos/charts/');
  await siteFrame(page).hydrated();

  await chartsPage(page).partLink('Open a socket').click();

  await expect(page).toHaveURL(/demos\/charts\/open-a-socket\/$/);
  await expect(chartsPage(page).region('Open a socket')).toBeVisible();
});

test('a desk reader goes from the first part to the Tables tab by its tab', {tag: '@desktop'}, async ({page}) => {
  await page.goto('demos/charts/');
  await siteFrame(page).hydrated();

  await demosPage(page).tab('Tables').click();

  await expect(page).toHaveURL(/demos\/tables\/$/);
  await expect(siteFrame(page).title).toHaveAccessibleName('Demos Tables');
});

test('a reader on the first chart part’s page follows its foot back to the drag sort tab', async ({page}) => {
  await page.goto('demos/charts/');
  await siteFrame(page).hydrated();

  await partFoot(page).link('Previous tab: Drag sort').click();

  await expect(page).toHaveURL(/demos\/drag-and-drop\/$/);
});

test('a reader at the end of the buckets part follows its foot on to the workspace, the fifth and last part, and finds the desk', async ({page}) => {
  await page.goto('demos/charts/group-trades-into-buckets/');
  await siteFrame(page).hydrated();

  await partFoot(page).link('Next: 5. The workspace').click();

  await expect(page).toHaveURL(/demos\/charts\/the-workspace\/$/);
  await expect(chartsPage(page).region('The workspace')).toContainText('Charts · part 5 of 5');
  await expect(partFoot(page).link('Previous: 4. Group trades into buckets, and let the script set the numbers')).toBeVisible();
  await expect(chartsPage(page).region('A desk of charts, kept in the address')).toBeVisible();
});

test('a reader on a busy machine follows the buckets part’s foot on to the workspace while trades still arrive, and the workspace is drawn as the address changes', {tag: '@webkit'}, async ({page}) => {
  await busyMachine(page);
  await page.goto('demos/charts/group-trades-into-buckets/');
  await siteFrame(page).hydrated();

  await partFoot(page).link('Next: 5. The workspace').click();

  await expect(page).toHaveURL(/demos\/charts\/the-workspace\/$/);
  await expect(chartsPage(page).region('The workspace')).toContainText('Charts · part 5 of 5', {timeout: 3000});
});

test('a reader opens the candles doorway on the workspace onto the first part building candles, and comes back to the desk they left', {tag: ['@chromium', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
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
