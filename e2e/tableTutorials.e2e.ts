import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {tablesDemo} from './__test_support';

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
