import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {menuBeside} from './__test_support';
import {partsPanel} from './__test_support/parts-panel';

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

test('a menu open at the anchor step closes when the arrow keys step back to the popover', async ({page}) => {
  const menu = menuBeside(page);
  await page.goto(`${address}?demos-menu=anchor`);
  await menu.open();

  await menu.stepsByKeyFrom('2 · Anchor it', 'ArrowLeft');

  await expect(menu.list).toBeHidden();
});

test('a menu open at the popover step closes when the arrow keys step on to the anchor', async ({page}) => {
  const menu = menuBeside(page);
  await page.goto(address);
  await menu.open();

  await menu.stepsByKeyFrom('1 · A popover', 'ArrowRight');

  await expect(menu.list).toBeHidden();
});

test.describe('the anchored menu leaves with its button', {tag: [
  '@phone', '@phoneSideways', '@shortPhoneSideways', '@iPhone', '@iPadSplitView',
  '@iPadUpright', '@iPadSideways', '@iPadUprightWindow', '@iPadSidewaysWindow', '@desktop',
  '@shortDesktopWindow', '@iPad13Upright', '@iPad11Upright', '@splitViewWide', '@justPastAPhone'
]}, () => {
  test('the menu anchored to its button closes once its button scrolls up out of the little page, and stays closed when it scrolls back', async ({page}) => {
    const menu = menuBeside(page);
    await page.goto(`${address}?demos-menu=anchor`);
    await menu.open();

    await menu.wheelsSortByOutOfTheLittlePage();
    await expect(menu.list).toBeHidden();
    await menu.wheelsSortByBackIntoTheLittlePage();

    await expect(menu.list).toBeHidden();
  });

  test('with a second placement, the menu closes once its button scrolls up out of the little page, and stays closed when it scrolls back', async ({page}) => {
    const menu = menuBeside(page);
    await page.goto(`${address}?demos-menu=second-placement`);
    await menu.open();

    await menu.wheelsSortByOutOfTheLittlePage();
    await expect(menu.list).toBeHidden();
    await menu.wheelsSortByBackIntoTheLittlePage();

    await expect(menu.list).toBeHidden();
  });

  test('the menu anchored to its button is gone once the page scrolls its button under the site’s bars', async ({page}) => {
    const menu = menuBeside(page);
    await page.goto(`${address}?demos-menu=anchor`);
    await menu.open();

    await menu.wheelsSortByUnderTheSiteBars();

    await expect(menu.list).toBeHidden();
  });

  test('with a second placement, the menu is gone once the page scrolls its button under the site’s bars', async ({page}) => {
    const menu = menuBeside(page);
    await page.goto(`${address}?demos-menu=second-placement`);
    await menu.open();

    await menu.wheelsSortByUnderTheSiteBars();

    await expect(menu.list).toBeHidden();
  });

  test('the menu anchored to its button closes when the reader hides the parts by key', async ({page}) => {
    const menu = menuBeside(page);
    await page.goto(`${address}?demos-menu=anchor`);
    await menu.open();

    await partsPanel(page).hideThePartsByKey();

    await expect(menu.list).toBeHidden();
  });

  test('with the parts hidden, the menu anchored to its button is gone once its button goes under the parts head', async ({page}) => {
    const menu = menuBeside(page);
    await page.goto(`${address}?demos-menu=anchor&demos-parts=hidden`);
    await menu.open();

    await menu.wheelsSortByUnderTheBarsAbove();

    await expect(menu.list).toBeHidden();
  });

  test('a press on the strip of Sort by still in view beside the site’s bars opens the menu, and it stays open', async ({page}) => {
    const menu = menuBeside(page);
    await page.goto(`${address}?demos-menu=anchor`);

    await menu.opensWithAStripOfSortByBesideTheBars();

    await expect(menu.list).toBeVisible();
  });
});

test('a menu opened near the bottom of what the reader sees opens above its button, and is gone once its button goes under the site’s bars', {tag: [
  '@phone', '@phoneSideways', '@shortPhoneSideways', '@iPhone', '@iPadSplitView',
  '@iPadUpright', '@iPadSideways', '@iPadUprightWindow', '@iPadSidewaysWindow', '@desktop',
  '@shortDesktopWindow', '@iPad11Upright', '@splitViewWide', '@justPastAPhone'
]}, async ({page}) => {
  const menu = menuBeside(page);
  await page.goto(`${address}?demos-menu=second-placement`);
  await menu.openNearTheBottomOfTheView();
  await expect.poll(menu.listBottomOffItsButton).toBeLessThanOrEqual(1);

  await menu.wheelsSortByUnderTheSiteBars();

  await expect(menu.list).toBeHidden();
});

test('a menu opened in a desktop window made narrower, whose bars reach further, stays open while its button is in view, and is gone once the button goes under them', {tag: '@desktop'}, async ({page}) => {
  const menu = menuBeside(page);
  await page.goto(`${address}?demos-menu=anchor`);
  await menu.openWithRoomBelow();
  await menu.resizesTheWindowTo({width: 1000, height: 900});
  await expect(menu.list).toBeVisible();

  await menu.wheelsSortByUnderTheSiteBars();

  await expect(menu.list).toBeHidden();
});

test('resizing the window after hiding the parts closes the open menu throws no error', {tag: '@desktop'}, async ({page}) => {
  const menu = menuBeside(page);
  await page.goto(`${address}?demos-menu=anchor`);
  await menu.open();
  await partsPanel(page).hideThePartsByKey();

  await menu.resizesTheWindowTo({width: 1000, height: 900});

  await expect(menu.list).toBeHidden();
});
