import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {partFoot, pillSwitch, siteFrame} from './__test_support';

test('a desk reader who chooses Vanilla under the still table finds the next part in the Vanilla build', {tag: '@desktop'}, async ({page}) => {
  await page.goto('demos/tables/the-still-table/');
  await siteFrame(page).hydrated();
  await pillSwitch(page, 'world').choose('Vanilla');

  await partFoot(page).link('Next: 5. Watch the market live').click();

  await expect(page).toHaveURL(/demos\/tables\/the-live-table-and-the-store\/\?demos-world=vanilla$/);
  await expect(pillSwitch(page, 'world').pill('Vanilla')).toBeChecked();
});

test('a reader follows the need’s foot on to the sketch’s page with the build kept', async ({page}) => {
  await page.goto('demos/tables/the-need-and-its-clues/?demos-world=vanilla');
  await siteFrame(page).hydrated();

  await partFoot(page).link('Next: 2. Sketch a design from the need').click();

  await expect(page).toHaveURL(/demos\/tables\/the-sketch\/\?demos-world=vanilla$/);
});

test('a reader at the end of the tables tab finds the foot saying it is the last part, with no part to go on to', async ({page}) => {
  await page.goto('demos/tables/resize/');
  await siteFrame(page).hydrated();

  await expect(partFoot(page).says('This is the last part.')).toBeVisible();
  await expect(partFoot(page).links()).toHaveText(['Previous: 8. Order the rows by a measure']);
});

test('a reader follows a story from the slices’ page to the part Read the market in a table, with the build kept', async ({page}) => {
  await page.goto('demos/tables/the-slices/?demos-world=vanilla');
  await siteFrame(page).hydrated();

  await page.getByRole('list', {name: 'the stories'}).getByRole('link', {name: 'Part 4 builds this story'}).click();

  await expect(page).toHaveURL(/demos\/tables\/the-still-table\/\?demos-world=vanilla$/);
  await expect(pillSwitch(page, 'world').pill('Vanilla')).toBeChecked();
});

test('a reader who follows a link out of the part Watch the market live and comes Back is on that part', async ({page}) => {
  await page.goto('demos/tables/the-live-table-and-the-store/?demos-world=vanilla');
  await siteFrame(page).hydrated();

  await page.getByRole('link', {name: 'Charts part 2', exact: true}).click();
  await expect(page).toHaveURL(/demos\/charts\/open-a-socket\/\?demos-world=vanilla$/);
  await page.goBack();

  await expect(page).toHaveURL(/demos\/tables\/the-live-table-and-the-store\/\?demos-world=vanilla$/);
  await expect(page.getByRole('heading', {level: 2, name: 'Watch the market live', exact: true})).toBeVisible();
});

test.describe('a reader with script turned off', () => {
  test.use({javaScriptEnabled: false});

  test('finds the store story of the part Watch the market live open as its page first draws', async ({page}) => {
    await page.goto('demos/tables/the-live-table-and-the-store/');

    await expect(page.getByRole('group', {name: 'A table the trader can rearrange keeps a store of its own'}))
      .toHaveAttribute('open');
  });
});
