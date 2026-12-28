import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {siteFrame, tablesDemo} from './__test_support';

test('a reader picks a tutorial from the tables tab, and Back and Forward step through the picks', async ({page}) => {
  const {tutorials, partLink} = tablesDemo(page);
  await page.goto('demos/tables/');
  await siteFrame(page).hydrated();

  await partLink('Order the rows by a measure').click();
  await expect(page).toHaveURL(/demos\/tables\/menu\/$/);
  await expect(tutorials.title('Order the rows by a measure')).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/demos\/tables\/$/);
  await expect(partLink('Order the rows by a measure')).toBeVisible();

  await page.goForward();
  await expect(tutorials.title('Order the rows by a measure')).toBeVisible();
});

test.describe('a reader with script turned off', () => {
  test.use({javaScriptEnabled: false});

  test('picks a tutorial from the tables tab and reads it whole', {tag: '@serverRendered'}, async ({page}) => {
    const {tutorials, partLink} = tablesDemo(page);
    await page.goto('demos/tables/');

    await partLink('Widen a column').click();

    await expect(page).toHaveURL(/demos\/tables\/resize\/$/);
    await expect(tutorials.title('Widen a column')).toBeVisible();
    await expect(tutorials.script).toBeVisible();
  });
});
