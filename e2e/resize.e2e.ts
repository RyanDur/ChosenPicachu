import {expect, Locator, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {arrivalPatience, columnHeaders, dragSortTable, finger, Stage, tableWorlds} from './__test_support';

const namingAShare = /, \d+%$/;

const nameOf = async (handle: Locator): Promise<string> => {
  const name = await handle.getAttribute('aria-label');
  expect(name).toMatch(namingAShare);
  return String(name);
};

const nameOnceMoved = async (handle: Locator, from: string): Promise<string> => {
  await expect(handle).not.toHaveAccessibleName(from);
  return nameOf(handle);
};

const measuredName = async (handle: Locator): Promise<string> => {
  await handle.focus();
  await expect(handle).toHaveAccessibleName(namingAShare);
  return nameOf(handle);
};

const narrowedToItsGrips = async (table: ReturnType<typeof dragSortTable>): Promise<void> => {
  const startingName = await measuredName(table.resizeHandle('lookback'));
  await table.narrowByKeys('lookback', 40);
  await nameOnceMoved(table.resizeHandle('lookback'), startingName);
};

const tableWithAHoldAColumnMoveTook = async (page: Page, stage: Stage) => {
  const table = await tableWorlds.opened(page, stage, {patience: arrivalPatience});
  const hold = await table.holdHandle('trades');
  await table.columnHeader('trades').focus();
  await page.keyboard.press('ArrowRight');
  await columnHeaders.inOrder(stage.holder(page), ['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
  await hold.letGo();
  return table;
};

const widthsDrawn = async (table: ReturnType<typeof dragSortTable>) =>
  ({tradesWidth: await table.drawnWidth('trades'), buysWidth: await table.drawnWidth('buys')});

for (const stage of tableWorlds.stages) {
  test.describe(`a finger, in ${stage.name}`, {tag: ['@iPhone', '@iPadUpright']}, () => {
    test('widens a column from a press under a coarse pointer just off its edge', async ({page}) => {
      const table = await tableWorlds.opened(page, stage, {patience: arrivalPatience});
      await table.pressBesideEdgeAndDrag('vwap', {besideBy: finger.miss, by: 30});
      const before = await table.announcedShare('vwap');

      await table.pressBesideEdgeAndDrag('vwap', {besideBy: finger.miss, by: 60});

      await expect.poll(() => table.announcedShare('vwap')).toBeGreaterThan(before);
    });

    test('moves a row by the far side of its grip while the column of grips is as narrow as it goes', async ({page}) => {
      const table = await tableWorlds.opened(page, stage, {patience: arrivalPatience});
      await narrowedToItsGrips(table);

      await table.dragRowPastByTheGripsFarSide(1, /^last 5 minutes/);

      await expect.poll(table.rowOrder).toEqual(['last 5 minutes', 'this minute', 'last 15 minutes', 'this hour', 'session']);
    });

    test('moves a row by the far side of its grip once the phone is turned sideways and the column narrowed', async ({page}) => {
      const table = await tableWorlds.opened(page, stage, {patience: arrivalPatience});
      await page.setViewportSize({width: 844, height: 390});
      await narrowedToItsGrips(table);

      await table.dragRowPastByTheGripsFarSide(1, /^last 5 minutes/);

      await expect.poll(table.rowOrder).toEqual(['last 5 minutes', 'this minute', 'last 15 minutes', 'this hour', 'session']);
    });

    test('opens the sort menu from a finger on the toggle beside the edge, and resizes nothing', async ({page}) => {
      const table = await tableWorlds.opened(page, stage, {patience: arrivalPatience});

      await table.sortToggle('trades').tap();

      await expect(table.sortMenu('trades')).toBeVisible();
      await expect(table.resizeHandle('trades')).toHaveAccessibleName('resize trades');
    });

    test('resizes under a new finger after a column move took the held header out of the page', async ({page, browserName}) => {
      test.skip(browserName !== 'chromium', 'only Chromium\'s DevTools protocol gives each finger its own pointer id');
      const table = await tableWorlds.opened(page, stage, {patience: arrivalPatience});
      const first = await table.fingerOnHandle('trades', 1);
      await table.columnHeader('trades').focus();
      await page.keyboard.press('ArrowRight');
      await columnHeaders.inOrder(stage.holder(page), ['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
      await first.lift();
      const before = await table.announcedShare('sells');

      const second = await table.fingerOnHandle('sells', 2);
      await second.carryTo(60);
      await second.lift();

      await expect.poll(() => table.announcedShare('sells')).toBeGreaterThan(before);
    });
  });

  test.describe(`a mouse, in ${stage.name}`, {tag: '@desktop'}, () => {
    test('a column narrows under a mouse to the same floor the keyboard stops at', async ({page, context}) => {
      const keyed = await tableWorlds.opened(await context.newPage(), stage, {patience: arrivalPatience});
      const dragged = await tableWorlds.opened(page, stage, {patience: arrivalPatience});
      const startingName = await measuredName(keyed.resizeHandle('buys'));
      await keyed.narrowByKeys('buys', 40);
      const floorName = await nameOnceMoved(keyed.resizeHandle('buys'), startingName);

      await dragged.dragEdge('buys', {by: -300, moves: 20});

      await expect(dragged.resizeHandle('buys')).toHaveAccessibleName(floorName);
    });

    test('keeps widening trades as buys, the column beside it, narrows past its whole name', async ({page}) => {
      const table = await tableWorlds.opened(page, stage, {patience: arrivalPatience});
      const startingName = await measuredName(table.resizeHandle('trades'));
      await table.dragEdge('trades', {by: 30, moves: 8});
      await nameOnceMoved(table.resizeHandle('trades'), startingName);
      const afterTheFirstDrag = await table.announcedShare('trades');

      await table.dragEdge('trades', {by: 170, moves: 20});

      await expect.poll(() => table.announcedShare('trades')).toBeGreaterThan(afterTheFirstDrag);
    });

    test('dragging the edge of trades toward its start draws it narrower, and buys wider', async ({page}) => {
      const table = await tableWorlds.opened(page, stage, {patience: arrivalPatience});
      const held = await table.holdHandle('trades');
      const {tradesWidth, buysWidth} = await widthsDrawn(table);

      await held.carryTo(-30);
      await held.letGo();

      await expect.poll(() => table.drawnWidth('trades')).toBeLessThan(tradesWidth);
      await expect.poll(() => table.drawnWidth('buys')).toBeGreaterThan(buysWidth);
    });

    test('dragging the edge of trades toward its end draws it wider, and buys narrower', async ({page}) => {
      const table = await tableWorlds.opened(page, stage, {patience: arrivalPatience});
      const held = await table.holdHandle('trades');
      const {tradesWidth, buysWidth} = await widthsDrawn(table);

      await held.carryTo(30);
      await held.letGo();

      await expect.poll(() => table.drawnWidth('trades')).toBeGreaterThan(tradesWidth);
      await expect.poll(() => table.drawnWidth('buys')).toBeLessThan(buysWidth);
    });

    test('a flick that leaves the edge in one move widens a column as far as a slow drag does', async ({page, context}) => {
      const slow = await tableWorlds.opened(await context.newPage(), stage, {patience: arrivalPatience});
      const flicked = await tableWorlds.opened(page, stage, {patience: arrivalPatience});
      const startingName = await measuredName(slow.resizeHandle('trades'));
      await slow.dragEdge('trades', {by: 120, moves: 20});
      const slowName = await nameOnceMoved(slow.resizeHandle('trades'), startingName);

      await flicked.dragEdge('trades', {by: 120, moves: 1});

      await expect(flicked.resizeHandle('trades')).toHaveAccessibleName(slowName);
    });

    test('after a flick, the next press on the same handle starts a new resize', async ({page}) => {
      const table = await tableWorlds.opened(page, stage, {patience: arrivalPatience});
      const startingName = await measuredName(table.resizeHandle('trades'));
      await table.dragEdge('trades', {by: 120, moves: 1});
      const flickedName = await nameOnceMoved(table.resizeHandle('trades'), startingName);

      await table.dragEdge('trades', {by: -40, moves: 5});

      await expect(table.resizeHandle('trades')).not.toHaveAccessibleName(flickedName);
    });

    test('passing over a handle whose hold a column move took resizes nothing', async ({page}) => {
      const table = await tableWithAHoldAColumnMoveTook(page, stage);
      const before = await table.announcedShare('sells');

      await table.hoverAcrossHandle('trades', 60);

      await expect(table.resizeHandle('sells')).toHaveAccessibleName(`resize sells, ${before}%`);
    });
  });

  test.describe(`a keyboard, in ${stage.name}`, {tag: '@desktop'}, () => {
    test('the left arrow draws trades narrower, and buys wider', async ({page}) => {
      const table = await tableWorlds.opened(page, stage, {patience: arrivalPatience});
      await table.focusHandle('trades');
      const {tradesWidth, buysWidth} = await widthsDrawn(table);

      await page.keyboard.press('ArrowLeft');

      await expect.poll(() => table.drawnWidth('trades')).toBeLessThan(tradesWidth);
      await expect.poll(() => table.drawnWidth('buys')).toBeGreaterThan(buysWidth);
    });

    test('the right arrow draws trades wider, and buys narrower', async ({page}) => {
      const table = await tableWorlds.opened(page, stage, {patience: arrivalPatience});
      await table.focusHandle('trades');
      const {tradesWidth, buysWidth} = await widthsDrawn(table);

      await page.keyboard.press('ArrowRight');

      await expect.poll(() => table.drawnWidth('trades')).toBeGreaterThan(tradesWidth);
      await expect.poll(() => table.drawnWidth('buys')).toBeLessThan(buysWidth);
    });

    test('widens trades with the right arrow as far as a mouse does', async ({page, context}) => {
      const dragged = await tableWorlds.opened(await context.newPage(), stage, {patience: arrivalPatience});
      const keyed = await tableWorlds.opened(page, stage, {patience: arrivalPatience});
      const startingName = await measuredName(dragged.resizeHandle('trades'));
      await dragged.dragEdge('trades', {by: 200, moves: 20});
      const draggedName = await nameOnceMoved(dragged.resizeHandle('trades'), startingName);

      await keyed.widenByKeys('trades', 40);

      await expect(keyed.resizeHandle('trades')).toHaveAccessibleName(draggedName);
    });

    test('keeps an arrow’s resize in the address after a column move left a mouse’s hold behind', async ({page}) => {
      const table = await tableWithAHoldAColumnMoveTook(page, stage);

      await table.focusHandle('trades');
      await page.keyboard.press('ArrowRight');

      await expect(page).toHaveURL(/demos-shares=/);
    });

    test('narrows a column by a key while its sort menu is open', async ({page}) => {
      const table = await tableWorlds.opened(page, stage, {patience: arrivalPatience});
      await table.sortToggle('trades').click();
      const opened = await measuredName(table.resizeHandle('trades'));
      await expect(table.sortMenu('trades')).toBeVisible();
      const share = await table.announcedShare('trades');

      await page.keyboard.press('ArrowLeft');

      await expect(table.resizeHandle('trades')).not.toHaveAccessibleName(opened);
      expect(await table.announcedShare('trades')).toBeLessThan(share);
    });
  });
}
