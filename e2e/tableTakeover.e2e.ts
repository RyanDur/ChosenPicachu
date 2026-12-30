import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {dragSortTable, hydration, tableWorlds, tabKey} from './__test_support';

const address = 'demos/tables/resize/?demos-world=react';

test('before its script runs, the part Widen a column gives no grip, handle or column to move, and Tab passes the columns; once it runs, a row moves, a handle resizes and a column moves', {tag: '@serverRendered'}, async ({page}) => {
  await hydration(page).holdBack(address);
  await page.goto(address);
  const trades = dragSortTable(page, tableWorlds.card(page).card);

  await test.step('nothing can be moved yet', async () => {
    await expect(trades.grip(1)).toBeDisabled();
    await expect(trades.resizeHandle('volume')).toBeDisabled();
    await tabKey.to(page, trades.columnHeader('trades'));
    await expect.soft(trades.columnHeader('trades')).not.toBeFocused();
  });

  await hydration(page).release();

  await test.step('a drag from the grip moves the row', async () => {
    const hold = await trades.holdRow(1);
    await hold.carryTo(trades.row(/last 15 minutes/));
    await hold.drop();
    await expect.poll(trades.rowOrder).toEqual(['last 5 minutes', 'last 15 minutes', 'this minute', 'this hour', 'session']);
  });

  await test.step('a drag on the handle resizes the column', async () => {
    await trades.focusHandle('volume');
    const before = await trades.announcedShare('volume');
    const {width, neighborWidth} = await trades.drawnWidths('volume', 'vwap');
    await trades.dragEdge('volume', {by: 60, moves: 10});
    await expect.poll(() => trades.announcedShare('volume')).toBeGreaterThan(before);
    await expect.poll(() => trades.drawnWidth('volume')).toBeGreaterThan(width);
    await expect.poll(() => trades.drawnWidth('vwap')).toBeLessThan(neighborWidth);
  });

  await test.step('Tab stops on the column, and an arrow moves it', async () => {
    await trades.resizeHandle('lookback').focus();
    await tabKey.to(page, trades.columnHeader('trades'));
    await expect(trades.columnHeader('trades')).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect.poll(trades.columnOrder).toEqual(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
  });
});
