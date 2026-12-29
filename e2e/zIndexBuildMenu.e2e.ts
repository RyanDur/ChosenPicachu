import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {anchoredMenuExhibit} from './__test_support';
import {partsPanel} from './__test_support/partsPanel';

const address = 'demos/z-index/lets-build-this-feature/';

test('the menu built as a popover opens in the middle of the window and stays there when the little page scrolls', async ({page}) => {
  const menu = anchoredMenuExhibit(page);
  await page.goto(address);
  await menu.open();
  await expect.poll(menu.placeInTheWindow).toEqual({down: 'middle', across: 'middle'});

  await menu.wheelsDownTheLittlePage(80);

  await expect.poll(menu.placeInTheWindow).toEqual({down: 'middle', across: 'middle'});
});

test('the menu anchored to its button opens below the button and follows it when the little page scrolls', async ({page}) => {
  const menu = anchoredMenuExhibit(page);
  await page.goto(address);
  await menu.stepsTo('2 · Anchor it');
  await menu.open();
  await expect.poll(menu.listTopOffItsButton).toBeLessThanOrEqual(1);

  await menu.wheelsDownTheLittlePage(80);

  await expect.poll(menu.listTopOffItsButton).toBeLessThanOrEqual(1);
});

test('with a second placement and room below its button, the menu opens below the button, as before', async ({page}) => {
  const menu = anchoredMenuExhibit(page);
  await page.goto(address);
  await menu.stepsTo('3 · A second placement');

  await menu.openWithRoomBelow();

  await expect.poll(menu.listTopOffItsButton).toBeLessThanOrEqual(1);
});

test.describe('the anchored menu leaves with its button', () => {
  test('the menu anchored to its button closes once its button scrolls up out of the little page, and stays closed when it scrolls back', {tag: '@iPhone'}, async ({page}) => {
    const menu = anchoredMenuExhibit(page);
    await page.goto(`${address}?demos-menu=anchor`);
    await menu.open();

    await menu.wheelsSortByOutOfTheLittlePage();
    await expect(menu.list).toBeHidden();
    await menu.wheelsSortByBackIntoTheLittlePage();

    await expect(menu.list).toBeHidden();
  });

  test('with the parts hidden, the menu anchored to its button is gone once its button goes under the parts head', {tag: '@desktop'}, async ({page}) => {
    const menu = anchoredMenuExhibit(page);
    await page.goto(`${address}?demos-menu=anchor&demos-parts=hidden`);
    await menu.open();

    await menu.wheelsSortByUnderTheBarsAbove();

    await expect(menu.list).toBeHidden();
  });

  test('a press on the strip of Sort by still in view beside the site’s bars opens the menu, and it stays open', {tag: ['@desktop', '@webkit']}, async ({page}) => {
    const menu = anchoredMenuExhibit(page);
    await page.goto(`${address}?demos-menu=anchor`);

    await menu.opensWithAStripOfSortByBesideTheBars();

    await expect(menu.list).toBeVisible();
  });
});

test('a menu opened near the bottom of what the reader sees opens above its button, and is gone once its button goes under the site’s bars', {tag: ['@phoneSideways', '@iPhone', '@iPadUpright', '@desktop']}, async ({page}) => {
  const menu = anchoredMenuExhibit(page);
  await page.goto(`${address}?demos-menu=second-placement`);
  await menu.openNearTheBottomOfTheView();
  await expect.poll(menu.listBottomOffItsButton).toBeLessThanOrEqual(1);

  await menu.wheelsSortByUnderTheSiteBars();

  await expect(menu.list).toBeHidden();
});

test('a menu opened in a desktop window made narrower, whose bars reach further, stays open while its button is in view, and is gone once the button goes under them', {tag: '@desktop'}, async ({page}) => {
  const menu = anchoredMenuExhibit(page);
  await page.goto(`${address}?demos-menu=anchor`);
  await menu.openWithRoomBelow();
  await menu.resizesTheWindowTo({width: 1000, height: 900});
  await expect(menu.list).toBeVisible();

  await menu.wheelsSortByUnderTheSiteBars();

  await expect(menu.list).toBeHidden();
});

test('resizing the window after hiding the parts closes the open menu throws no error', {tag: '@desktop'}, async ({page}) => {
  const menu = anchoredMenuExhibit(page);
  await page.goto(`${address}?demos-menu=anchor`);
  await menu.open();
  await partsPanel(page).hideThePartsByKey();

  await menu.resizesTheWindowTo({width: 1000, height: 900});

  await expect(menu.list).toBeHidden();
});
