import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {tablesDemo} from './__test_support';

test('a reader of the tables parts list finds the build parts named for the trader’s stories', async ({page}) => {
  await page.goto('demos/tables/');

  await expect(tablesDemo(page).partLinks).toContainText(
    ['Read the market in a table', 'Watch the market live', 'Order the rows by a measure', 'Widen a column']);
});

test('a reader of the tables parts list finds parts 1 to 3 asked for and the rest built one story to a part', async ({page}) => {
  await page.goto('demos/tables/');
  const {partsUnder} = tablesDemo(page);

  await expect(partsUnder('What the trader asked for')).toHaveText(
    ['Start with the need, and let it pick the element', 'Sketch a design from the need', 'Slice the design into stories']);
  await expect(partsUnder('Build it, one story to a part')).toHaveText(
    ['Read the market in a table', 'Watch the market live', 'Drag sort', 'Order the rows by a measure', 'Widen a column']);
});

test('a reader who opens a tables part by its address from before finds the same part, under its new name', async ({page}) => {
  await page.goto('demos/tables/menu/');

  await expect(tablesDemo(page).tutorials.title('Order the rows by a measure')).toBeVisible();
});
