import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {nestedContextExhibit} from './__test_support';

const address = 'demos/z-index/why-9999-still-loses/';

test('the list written inside card A, at z-index 9999, opens under card B', async ({page}) => {
  const exhibit = nestedContextExhibit(page);
  await page.goto(address);

  await exhibit.stepsTo('3 · The list inside');

  await expect.poll(exhibit.takesPressAtOverlap('card B')).toBe(true);
  await expect(exhibit.browserStatus).toHaveText('The list opens under card B.');
});

test('the same list written outside card A opens over card B', async ({page}) => {
  const exhibit = nestedContextExhibit(page);
  await page.goto(address);
  await exhibit.stepsTo('3 · The list inside');

  await exhibit.stepsTo('4 · The list outside');

  await expect.poll(exhibit.takesPressAtOverlap('the list')).toBe(true);
  await expect(exhibit.browserStatus).toHaveText('The list opens over card B.');
});
