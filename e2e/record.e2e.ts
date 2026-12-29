import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {pressTab, recordPage, tabsTo} from './__test_support';

test('a keyboard reader who follows a line in Presentation\'s story reaches that moment in the timeline, and one Tab carries on inside it', async ({page}) => {
  await page.goto('record/');
  await tabsTo(page, recordPage(page).storyLineTo('Presentation', '1998 The browsers need to agree'), {within: 200});
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/record\/#the-browsers-need-to-agree$/);
  const moment = recordPage(page).moment('The browsers need to agree');
  await expect(moment).toBeFocused();

  await pressTab(page);

  await expect(recordPage(page).linkInTheMoment('The browsers need to agree', 'The Box Acid Test')).toBeFocused();
});

test('an address that names a moment inside a year of two lands on that moment, with the year\'s fold open', async ({page}) => {
  await page.goto('record/#pages-need-to-respond');
  const moment = recordPage(page).moment('Pages need to respond');

  await expect(recordPage(page).titleOfTheMoment('Pages need to respond')).toBeVisible();
  await expect(moment).toBeFocused();
});
