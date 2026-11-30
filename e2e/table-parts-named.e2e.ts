import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {tablesDemo} from './__test_support';

test('a reader who opens a renamed tables part by its address from before finds it under its new name', async ({page}) => {
  await page.goto('demos/tables/the-still-table/');

  await expect(tablesDemo(page).tutorials.title('Read the market in a table')).toBeVisible();
});
