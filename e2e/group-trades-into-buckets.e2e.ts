import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {partFoot, pillSwitch, siteFrame} from './__test_support';

const theOpening = new Date('2026-12-04T09:00:00Z');

test('a reader follows the join part on to the fourth, which groups trades into buckets', async ({page}) => {
  await page.clock.install({time: theOpening});
  await page.clock.pauseAt(theOpening);
  await page.goto('demos/charts/join-the-past/');
  await siteFrame(page).hydrated();

  await partFoot(page).link('Next: 4. Group trades into buckets, and let the script set the numbers').click();

  await expect(page).toHaveURL(/demos\/charts\/group-trades-into-buckets\/$/);
  await expect(page.getByRole('heading', {
    level: 2, name: 'Group trades into buckets, and let the script set the numbers', exact: true
  })).toBeVisible();
});

test('a reader waits with the connection open, and the trades that arrive start a new bucket', async ({page}) => {
  await page.clock.install({time: theOpening});
  await page.clock.pauseAt(theOpening);
  await page.goto('demos/charts/group-trades-into-buckets/');
  await siteFrame(page).hydrated();
  const theChart = page.getByRole('region', {name: 'The chart, drawn by the feed'});
  await expect(theChart).toContainText('8 trades so far, in 3 live buckets.');

  await page.clock.runFor(3000);

  await expect(theChart).toContainText('9 trades so far, in 4 live buckets.');
});

test('a reader chooses candles, and the feed draws its buckets as candles', async ({page}) => {
  await page.clock.install({time: theOpening});
  await page.clock.pauseAt(theOpening);
  await page.goto('demos/charts/group-trades-into-buckets/');
  await siteFrame(page).hydrated();

  await pillSwitch(page, 'The chart this tutorial builds').choose('candles');

  await expect(page.getByRole('region', {name: 'The chart, drawn by the feed'})
    .getByRole('figure', {name: 'The drawing · 240 across, 80 down, and the volume under it'})).toContainText('lowest: 96.');
});
