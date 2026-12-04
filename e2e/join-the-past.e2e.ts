import {expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {partFoot, pillSwitch, siteFrame} from './__test_support';

const theExhibit = (page: Page) => page.getByRole('region', {name: 'The past, then the live trades'});

const theMinutes = (page: Page) => theExhibit(page)
  .getByRole('list', {name: 'One box for each minute · light is fetched, dark is live, dashed is fetched and dropped by the join'}).getByRole('listitem');

test('a reader follows the socket part on to the third, where the fetched candles meet the live ones at one minute', async ({page}) => {
  await page.goto('demos/charts/open-a-socket/');
  await siteFrame(page).hydrated();

  await partFoot(page).link('Next: 3. Join the past to the present').click();

  await expect(page).toHaveURL(/demos\/charts\/join-the-past\/$/);
  await expect(theExhibit(page)).toContainText('4 fetched candles, then 3 live ones. They meet at 09:00.');
  await expect(theMinutes(page)).toHaveText([
    '08:56 100 fetched', '08:57 99 fetched', '08:58 97 fetched', '08:59 100 fetched',
    '09:00 106 live', '09:01 107 live', '09:02 102 live',
    '09:00 103 fetched, dropped', '09:01 102 fetched, dropped'
  ]);
});

test('a reader chooses “not fetched yet” and finds only the live minutes, kept in the address', async ({page}) => {
  await page.goto('demos/charts/join-the-past/');
  await siteFrame(page).hydrated();

  await pillSwitch(page, 'The past').choose('not fetched yet');

  await expect(page).toHaveURL(/demos\/charts\/join-the-past\/\?demos-past=not-fetched$/);
  await expect(theMinutes(page)).toHaveText(['09:00 106 live', '09:01 107 live', '09:02 102 live']);
  await expect(theExhibit(page)).toContainText('Only the live candles so far: 3. The chart starts at the minute the reader arrived.');
});
