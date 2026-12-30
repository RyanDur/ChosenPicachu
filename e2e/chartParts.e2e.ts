import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {keepMachineBusy, chartsPage, partFoot, siteFrame} from './__test_support';

test('a reader on a busy machine follows the buckets part’s foot on to the workspace while trades still arrive, and the workspace is drawn as the address changes', {tag: '@webkit'}, async ({page}) => {
  await keepMachineBusy(page);
  await page.goto('demos/charts/group-trades-into-buckets/');
  await siteFrame(page).hydrated();

  await partFoot(page).link('Next: 5. The workspace').click();

  await expect(page).toHaveURL(/demos\/charts\/the-workspace\/$/);
  await expect(chartsPage(page).region('The workspace')).toContainText('Charts · part 5 of 5', {timeout: 3000});
});
