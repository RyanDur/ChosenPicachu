import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {practicePage} from './__test_support';

test('a reader with the styles off meets "Where a rule lives" once, under its caption', async ({page}) => {
  const practice = practicePage(page);
  await practice.arrivesWithItsStylesOff();

  await page.goto('practice/presentation/');

  await expect(practice.drawingsShownIn(practice.figure(/^Where a rule lives\./))).toHaveCount(1);
});

test('a reader with the styles off meets the page\'s table of contents once, under its caption', async ({page}) => {
  const practice = practicePage(page);
  await practice.arrivesWithItsStylesOff();

  await page.goto('practice/structure/');

  await expect(practice.drawingsShownIn(practice.figure(/^The page’s table of contents\./))).toHaveCount(1);
});
