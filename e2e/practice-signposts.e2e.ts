import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {practicePage, recordPage, siteFrame} from './__test_support';

test('a reader who follows the Behavior story from Practice lands on that story on the record', async ({page}) => {
  await page.goto('practice/structure/');

  await practicePage(page).tradeLink('the Behavior story').click();

  await expect(page).toHaveURL(/\/record\/\?practice-place=structure#behavior$/);
  await expect(recordPage(page).story('Behavior')).toBeFocused();
});

test('a reader with a build chosen who follows the tables demo from the Behavior tab keeps that build', async ({page}) => {
  await page.goto('practice/behavior/?demos-world=vanilla');
  await siteFrame(page).hydrated();

  await page.getByRole('main').getByRole('link', {name: 'tables demo', exact: true}).click();

  await expect(page).toHaveURL(/\/demos\/tables\/[a-z-]+\/\?demos-world=vanilla&practice-place=behavior$/);
});
