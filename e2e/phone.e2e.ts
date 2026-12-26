import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {demosPage, recordPage, scrolling} from './__test_support';

test('following a link lands at the top of the next page', {tag: '@phone'}, async ({page}) => {
  await page.goto('record/');
  const away = recordPage(page).linkToTheDemos;
  await away.scrollIntoViewIfNeeded();
  expect(await scrolling.documentY(page)).toBeGreaterThan(0);

  await away.click();
  await expect(demosPage(page).tabs).toBeVisible();

  await expect.poll(() => scrolling.documentY(page)).toBe(0);
});
