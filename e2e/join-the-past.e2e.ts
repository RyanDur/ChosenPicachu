import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {joinThePast, partFoot, pillSwitch, siteFrame} from './__test_support';

const theOpening = new Date('2026-12-04T09:00:00Z');

test('a reader follows the socket part on to the third, where the fetched candles meet the live ones at one minute', async ({page}) => {
  await page.clock.install({time: theOpening});
  await page.clock.pauseAt(theOpening);
  await page.goto('demos/charts/open-a-socket/');
  await siteFrame(page).hydrated();

  await partFoot(page).link('Next: 3. Join the past to the present').click();

  await expect(page).toHaveURL(/demos\/charts\/join-the-past\/$/);
  await expect(joinThePast(page).exhibit).toContainText('4 fetched candles, then 3 live ones. They meet at 09:00.');
  await expect(joinThePast(page).minutes()).toHaveText([
    '08:56 100 fetched', '08:57 99 fetched', '08:58 97 fetched', '08:59 100 fetched',
    '09:00 106 live', '09:01 107 live', '09:02 102 live',
    '09:00 103 fetched, dropped', '09:01 102 fetched, dropped'
  ]);
});

test('a reader chooses “not fetched yet” and finds only the live minutes, kept in the address', async ({page}) => {
  await page.clock.install({time: theOpening});
  await page.clock.pauseAt(theOpening);
  await page.goto('demos/charts/join-the-past/');
  await siteFrame(page).hydrated();

  await pillSwitch(page, 'The past').choose('not fetched yet');

  await expect(page).toHaveURL(/demos\/charts\/join-the-past\/\?demos-past=not-fetched$/);
  await expect(joinThePast(page).minutes()).toHaveText(['09:00 106 live', '09:01 107 live', '09:02 102 live']);
  await expect(joinThePast(page).exhibit).toContainText('3 live candles. Nothing before them has been fetched.');
});

test('with the connection open, a trade in a new minute adds a live box on the right, and the oldest box leaves from the left', async ({page}) => {
  await page.clock.install({time: theOpening});
  await page.clock.pauseAt(theOpening);
  await page.goto('demos/charts/join-the-past/');
  await siteFrame(page).hydrated();
  await expect(pillSwitch(page, 'The connection').pill('open')).toBeChecked();

  await page.clock.runFor(3000);

  await expect(joinThePast(page).minutes()).toHaveText([
    '08:57 99 fetched', '08:58 97 fetched', '08:59 100 fetched',
    '09:00 106 live', '09:01 107 live', '09:02 102 live', '09:03 97 live',
    '09:00 103 fetched, dropped', '09:01 102 fetched, dropped'
  ]);
});
