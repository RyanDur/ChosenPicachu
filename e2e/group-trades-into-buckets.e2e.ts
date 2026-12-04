import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {partFoot, siteFrame} from './__test_support';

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
