import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {courseStations, pressTab, tabsTo} from './__test_support';

test('a keyboard reader who follows a story\'s station link carries on inside that station with one Tab', async ({page}) => {
  await page.goto('demos/drag-and-drop/');
  await tabsTo(page, courseStations(page).smallerStoryLink('station 3'));
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#station-3$/);

  await pressTab(page);

  await expect(courseStations(page).dialsLink).toBeFocused();
});

test('an address that names a station takes the keyboard to that station', async ({page}) => {
  await page.goto('demos/drag-and-drop/#station-3');

  await expect(courseStations(page).station('Add features, in the order they were asked for')).toBeFocused();
});
