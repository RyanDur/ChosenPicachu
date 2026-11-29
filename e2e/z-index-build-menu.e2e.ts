import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {menuBeside} from './__test_support';

const address = 'demos/z-index/lets-build-this-feature/';

test('the menu’s button shows in the little window before the reader scrolls it', async ({page}) => {
  const menu = menuBeside(page);

  await page.goto(address);

  await expect.poll(menu.sortByInTheLittleWindow).toBe(true);
});

test('the menu built as a popover opens in the middle of the window and stays there when the little page scrolls', async ({page}) => {
  const menu = menuBeside(page);
  await page.goto(address);
  await menu.open();
  await expect.poll(menu.listCenterOffTheWindow).toBeLessThanOrEqual(1);

  await menu.scrollTheLittlePage(80);

  await expect.poll(menu.listCenterOffTheWindow).toBeLessThanOrEqual(1);
});

test('the menu anchored to its button opens below the button and follows it when the little page scrolls', async ({page}) => {
  const menu = menuBeside(page);
  await page.goto(address);
  await menu.stepsTo('2 · Anchor it');
  await menu.open();
  await expect.poll(menu.listTopOffItsButton).toBeLessThanOrEqual(1);

  await menu.scrollTheLittlePage(80);

  await expect.poll(menu.listTopOffItsButton).toBeLessThanOrEqual(1);
});

test('a copied address at the anchor step opens the menu below its button', async ({page}) => {
  const menu = menuBeside(page);
  await page.goto(`${address}?menu=anchor`);

  await menu.open();

  await expect.poll(menu.listTopOffItsButton).toBeLessThanOrEqual(1);
});
