import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {pillSwitch, practicePage, siteFrame} from './__test_support';

test('a reader who follows the tables demo link on the Behavior tab lands where both builds can be pressed', async ({page}) => {
  await page.goto('practice/behavior/');
  await siteFrame(page).hydrated();

  await practicePage(page).link('tables demo').click();

  await expect(page).toHaveURL(/\/demos\/tables\/resize\/\?practice-place=behavior$/);
  const world = pillSwitch(page, 'world');
  await expect(world.wordsOf('React')).toBeVisible();
  await expect(world.wordsOf('Vanilla')).toBeVisible();
});

test('a reader who follows the Behavior tab\'s link to the elements lands on that part of the Structure tab, with focus there', {tag: ['@chromium', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  await page.goto('practice/behavior/');

  await practicePage(page).link('From the content to the element').click();

  await expect(page).toHaveURL(/\/practice\/structure\/#from-the-content-to-the-element$/);
  await expect(practicePage(page).part('From the content to the element')).toBeFocused();
});
