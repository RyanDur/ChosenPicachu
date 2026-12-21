import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {menuBeside} from './__test_support';

const address = 'demos/z-index/lets-build-this-feature/';

test('the menu built as a popover opens in the middle of the window and stays there when the little page scrolls', async ({page}) => {
  const menu = menuBeside(page);
  await page.goto(address);
  await menu.open();
  await expect.poll(menu.placeInTheWindow).toEqual({down: 'middle', across: 'middle'});

  await menu.wheelsDownTheLittlePage(80);

  await expect.poll(menu.placeInTheWindow).toEqual({down: 'middle', across: 'middle'});
});

test('the menu anchored to its button opens below the button and follows it when the little page scrolls', async ({page}) => {
  const menu = menuBeside(page);
  await page.goto(address);
  await menu.stepsTo('2 · Anchor it');
  await menu.open();
  await expect.poll(menu.listTopOffItsButton).toBeLessThanOrEqual(1);

  await menu.wheelsDownTheLittlePage(80);

  await expect.poll(menu.listTopOffItsButton).toBeLessThanOrEqual(1);
});

test('a copied address at the anchor step opens the menu below its button', async ({page}) => {
  const menu = menuBeside(page);
  await page.goto(`${address}?demos-menu=anchor`);

  await menu.open();

  await expect.poll(menu.listTopOffItsButton).toBeLessThanOrEqual(1);
});

test('with a second placement and its button near the bottom of the window, the menu opens above the button', async ({page}) => {
  const menu = menuBeside(page);
  await page.goto(`${address}?demos-menu=second-placement`);

  await menu.openNearTheBottomOfTheWindow();

  await expect.poll(menu.listBottomOffItsButton).toBeLessThanOrEqual(1);
});

test('with a second placement and room below its button, the menu opens below the button, as before', async ({page}) => {
  const menu = menuBeside(page);
  await page.goto(address);
  await menu.stepsTo('3 · A second placement');

  await menu.openWithRoomBelow();

  await expect.poll(menu.listTopOffItsButton).toBeLessThanOrEqual(1);
});
