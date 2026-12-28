import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {demosPage, groupTradesIntoBuckets, partFoot, pillSwitch, siteFrame, stoppedClock} from './__test_support';

const theOpening = new Date('2026-12-04T09:00:00Z');

test('a reader follows the join part on to the fourth, which groups trades into buckets', async ({page}) => {
  await stoppedClock(page).showing(theOpening);
  await page.goto('demos/charts/join-the-past/');
  await siteFrame(page).hydrated();

  await partFoot(page).link('Next: 4. Group trades into buckets, and let the script set the numbers').click();

  await expect(page).toHaveURL(/demos\/charts\/group-trades-into-buckets\/$/);
  await expect(demosPage(page).partTitle('Group trades into buckets, and let the script set the numbers')).toBeVisible();
});

test('a reader waits with the connection open, and the trades that arrive start a new bucket', async ({page}) => {
  await stoppedClock(page).showing(theOpening);
  await page.goto('demos/charts/group-trades-into-buckets/');
  await siteFrame(page).hydrated();
  const {chart} = groupTradesIntoBuckets(page);
  await expect(chart).toContainText('8 trades so far, in 3 live buckets.');

  await page.clock.runFor(3000);

  await expect(chart).toContainText('9 trades so far, in 4 live buckets.');
});

test('a reader chooses candles, and the feed draws its buckets as candles', async ({page}) => {
  await stoppedClock(page).showing(theOpening);
  await page.goto('demos/charts/group-trades-into-buckets/');
  await siteFrame(page).hydrated();

  await pillSwitch(page, 'The chart this tutorial builds').choose('candles');

  await expect(groupTradesIntoBuckets(page).drawing).toContainText('lowest: 96.');
});
