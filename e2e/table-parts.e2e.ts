import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {partFoot, pillSwitch, siteFrame, tablesDemo} from './__test_support';

test('a desk reader who chooses Vanilla beside the opening finds the part Read the market in a table in the Vanilla build', {tag: '@desktop'}, async ({page}) => {
  await page.goto('demos/tables/');
  await siteFrame(page).hydrated();
  await pillSwitch(page, 'world').choose('Vanilla');

  await tablesDemo(page).partLink('Read the market in a table').click();

  await expect(page).toHaveURL(/demos\/tables\/the-still-table\/\?world=vanilla$/);
  await expect(pillSwitch(page, 'world').pill('Vanilla')).toBeChecked();
});

test('a reader follows the need and its clues’ foot on to the sketch’s page with the build kept', async ({page}) => {
  await page.goto('demos/tables/the-need-and-its-clues/?world=vanilla');
  await siteFrame(page).hydrated();

  await partFoot(page).link('Next: 2. Sketch a design from the need').click();

  await expect(page).toHaveURL(/demos\/tables\/the-sketch\/\?world=vanilla$/);
  await expect(pillSwitch(page, 'world').pill('Vanilla')).toBeChecked();
});

test('a reader at the end of the tables tab finds the foot saying it is the last part, with no part to go on to', async ({page}) => {
  await page.goto('demos/tables/resize/');
  await siteFrame(page).hydrated();

  await expect(partFoot(page).says('This is the last part.')).toBeVisible();
  await expect(partFoot(page).links()).toHaveText(['Previous: 8. Order the rows by a measure']);
});

test('a reader follows a slice from the slices’ page to the part Read the market in a table, with the build kept and its story open', async ({page}) => {
  await page.goto('demos/tables/the-slices/?world=vanilla');
  await siteFrame(page).hydrated();

  await page.getByRole('list', {name: 'the slices'}).getByRole('link', {name: 'part 4'}).click();

  await expect(page).toHaveURL(/demos\/tables\/the-still-table\/\?world=vanilla$/);
  await expect(pillSwitch(page, 'world').pill('Vanilla')).toBeChecked();
  await expect(page.getByRole('group', {name: 'The trader can read the market in a table'})).toHaveAttribute('open');
});

test('a reader who follows a link out of the part Watch the market live and comes Back is on that part', async ({page}) => {
  await page.goto('demos/tables/the-live-table-and-the-store/?world=vanilla');
  await siteFrame(page).hydrated();

  await page.getByRole('link', {name: 'charts tab', exact: true}).click();
  await expect(page).toHaveURL(/demos\/charts\/\?world=vanilla$/);
  await page.goBack();

  await expect(page).toHaveURL(/demos\/tables\/the-live-table-and-the-store\/\?world=vanilla$/);
  await expect(page.getByRole('heading', {level: 2, name: 'Watch the market live', exact: true})).toBeVisible();
});

test.describe('a reader with script turned off', () => {
  test.use({javaScriptEnabled: false});

  test('finds both stories of the part Watch the market live open as its page first draws', async ({page}) => {
    await page.goto('demos/tables/the-live-table-and-the-store/');

    await expect(page.getByRole('group', {name: 'The trader can watch the market live, one lookback beside another'})).toHaveAttribute('open');
    await expect(page.getByRole('group', {name: 'The page is a store, and so is the table'})).toHaveAttribute('open');
  });
});
