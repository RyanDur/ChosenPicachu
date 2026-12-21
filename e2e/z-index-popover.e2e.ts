import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {hydration, popoverExhibit, siteFrame, wholeOnTop} from './__test_support';

const address = 'demos/z-index/why-the-popover-wins/';
const middleOfTheWindow = {down: 'middle', across: 'middle'};

test.describe('the menu in the top layer', {tag: ['@iPhone', '@desktop']}, () => {
  test('left alone, the list Sort by opens sits in the middle of the window, over everything', async ({page}) => {
    await page.goto(address);
    await siteFrame(page).hydrated();
    const menu = popoverExhibit(page);

    await menu.sortBy.click();

    await expect(menu.list).toBeVisible();
    await expect.poll(menu.placeInTheWindow).toEqual(middleOfTheWindow);
    await expect.poll(() => wholeOnTop(menu.list)).toBe(true);
  });

  test('with card one given z-index 9999, the list still opens above the card', async ({page}) => {
    await page.goto(address);
    await siteFrame(page).hydrated();
    const menu = popoverExhibit(page);
    await menu.nineThousand.click();
    await expect(menu.nineThousand).toBeChecked();
    await menu.cutsTheWindowSoCardOneIsInItsMiddle();

    await menu.sortBy.press('Enter');

    await expect(menu.list).toBeVisible();
    await expect.poll(menu.listIsLevelWithCardOne).toBe(true);
    await expect.poll(menu.placeInTheWindow).toEqual(middleOfTheWindow);
    await expect.poll(() => wholeOnTop(menu.list)).toBe(true);
  });
});

const tabsToNewest = async (page: Page) => {
  await page.goto(address);
  await siteFrame(page).hydrated();
  const menu = popoverExhibit(page);
  await menu.sortBy.press('Enter');
  await page.keyboard.press('Tab');
  await expect(menu.newest).toBeFocused();
  return menu;
};

test('Escape closes the list and gives focus back to Sort by', async ({page}) => {
  const menu = await tabsToNewest(page);

  await page.keyboard.press('Escape');

  await expect(menu.list).toBeHidden();
  await expect(menu.sortBy).toBeFocused();
});

test('a keyboard reader picks Newest, and the list closes with focus back on Sort by', async ({page}) => {
  const menu = await tabsToNewest(page);

  await page.keyboard.press('Enter');

  await expect(menu.list).toBeHidden();
  await expect(menu.sortBy).toBeFocused();
});

test('a click outside the list closes it', async ({page}) => {
  await page.goto(address);
  await siteFrame(page).hydrated();
  const menu = popoverExhibit(page);
  await menu.sortBy.click();
  await expect(menu.list).toBeVisible();

  await siteFrame(page).title.click();

  await expect(menu.list).toBeHidden();
});

test('a keyboard reader tabs from the little page to Sort by, through Newest and Oldest while the list is open, then to Open', async ({page}) => {
  await page.goto(address);
  await siteFrame(page).hydrated();
  const menu = popoverExhibit(page);
  await menu.littlePage.focus();
  await page.keyboard.press('Tab');
  await expect(menu.sortBy).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(menu.list).toBeVisible();

  await page.keyboard.press('Tab');
  await expect(menu.newest).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(menu.oldest).toBeFocused();
  await page.keyboard.press('Tab');

  await expect(menu.open).toBeFocused();
});

test('given the page before its script runs, the 9999 checkbox is disabled; once the script runs, a press ticks it', async ({page}) => {
  await hydration(page).holdBack(address);
  await page.goto(address);
  const menu = popoverExhibit(page);

  await expect(menu.nineThousand).toBeDisabled();
  await hydration(page).release();

  await menu.nineThousand.click();

  await expect(menu.nineThousand).toBeChecked();
});

test.describe('placing the list', {tag: ['@iPhone', '@desktop']}, () => {
  test('a reader picks top corner, opens the list, and finds it in the window’s top right corner', async ({page}) => {
    await page.goto(address);
    await siteFrame(page).hydrated();
    const menu = popoverExhibit(page);

    await menu.placeTheList('top corner');
    await menu.sortBy.click();

    await expect.poll(menu.placeInTheWindow).toEqual({down: 'top', across: 'right'});
  });

  test('a reader picks bottom middle, opens the list, and finds it at the window’s bottom, centered', async ({page}) => {
    await page.goto(address);
    await siteFrame(page).hydrated();
    const menu = popoverExhibit(page);

    await menu.placeTheList('bottom middle');
    await menu.sortBy.click();

    await expect.poll(menu.placeInTheWindow).toEqual({down: 'bottom', across: 'middle'});
  });

  test('a reader picks bottom corner, opens the list, and finds it in the window’s bottom left corner', async ({page}) => {
    await page.goto(address);
    await siteFrame(page).hydrated();
    const menu = popoverExhibit(page);

    await menu.placeTheList('bottom corner');
    await menu.sortBy.click();

    await expect.poll(menu.placeInTheWindow).toEqual({down: 'bottom', across: 'left'});
  });

  test('a reader picks left alone after another place, opens the list, and finds it centered again', async ({page}) => {
    await page.goto(`${address}?demos-list-at=bottom-corner`);
    await siteFrame(page).hydrated();
    const menu = popoverExhibit(page);

    await menu.placeTheList('left alone');
    await menu.sortBy.click();

    await expect.poll(menu.placeInTheWindow).toEqual(middleOfTheWindow);
  });
});

test('with the list open and left alone, a keyboard reader picks top corner and the list moves to the window’s top right corner', async ({page}) => {
  await page.goto(address);
  await siteFrame(page).hydrated();
  const menu = popoverExhibit(page);
  await menu.sortBy.press('Enter');
  await expect(menu.list).toBeVisible();

  await menu.placePill('left alone').focus();
  await page.keyboard.press('ArrowRight');

  await expect(menu.placePill('top corner')).toBeChecked();
  await expect(menu.list).toBeVisible();
  await expect.poll(menu.placeInTheWindow).toEqual({down: 'top', across: 'right'});
});

test('a copied address with the list in the bottom middle opens the list there', async ({page}) => {
  await page.goto(`${address}?demos-list-at=bottom-middle`);
  await siteFrame(page).hydrated();
  const menu = popoverExhibit(page);

  await menu.sortBy.click();

  await expect.poll(menu.placeInTheWindow).toEqual({down: 'bottom', across: 'middle'});
});
