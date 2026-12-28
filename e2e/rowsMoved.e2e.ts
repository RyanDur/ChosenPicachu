import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {tableWorlds} from './__test_support';

const tradersRows = ['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session'];
const sessionOnTop = ['session', 'this minute', 'last 5 minutes', 'last 15 minutes', 'this hour'];

for (const stage of tableWorlds.rowPart) {
  test.describe(`the part Move a row in the ${stage.name} world`, {tag: '@desktop'}, () => {
    test('puts the bottom row on top when the reader drags it there by its grip', {tag: ['@chromium', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
      const table = await tableWorlds.opened(page, stage);
      const hold = await table.holdRow(5);

      await hold.carryTo(table.row(/^this minute/));
      await hold.drop();

      await expect.poll(() => table.rowOrder()).toEqual(sessionOnTop);
    });

    test('tells the rows in the order the reader moved them to', async ({page}) => {
      const table = await tableWorlds.opened(page, stage);
      const hold = await table.holdRow(5);

      await hold.carryTo(table.row(/^this minute/));
      await hold.drop();

      await expect(tableWorlds.movedRowsToldLine(page, 'The arrangement the store holds:'))
        .toHaveText(new RegExp(`Rows: ${sessionOnTop.join(', ')}\\.$`));
    });

    test('tells where the rows started and how tall they were when the reader grabbed a grip', {tag: ['@chromium', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
      const table = await tableWorlds.opened(page, stage);
      await table.bringGripToTheMiddle(5);
      const rowsBeforeTheGrab = await tableWorlds.rowsAsTold(page, stage);

      await table.holdRow(5);

      await expect(tableWorlds.movedRowsToldLine(page, stage.grabLabel))
        .toHaveText(`${stage.grabLabel} ${rowsBeforeTheGrab} The drag takes no more measurements.`);
    });

    test('reports where the moved row landed', {tag: ['@chromium', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
      const table = await tableWorlds.opened(page, stage);
      const hold = await table.holdRow(5);

      await hold.carryTo(table.row(/^this minute/));
      await hold.drop();

      await expect(tableWorlds.movedRowsToldLine(page, 'The move report, which a screen reader announces:'))
        .toHaveText('The move report, which a screen reader announces: session moved to 1 of 5');
    });

    test('moves a row one place up on the up arrow and keeps the focus on its grip', async ({page}) => {
      const table = await tableWorlds.opened(page, stage);

      await table.moveRowByKey(5, 'ArrowUp');

      await expect.poll(() => table.rowOrder())
        .toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'session', 'this hour']);
      await expect(table.grip(4)).toBeFocused();
    });

    test('moves the first row one place down on the down arrow', async ({page}) => {
      const table = await tableWorlds.opened(page, stage);

      await table.moveRowByKey(1, 'ArrowDown');

      await expect.poll(() => table.rowOrder())
        .toEqual(['last 5 minutes', 'this minute', 'last 15 minutes', 'this hour', 'session']);
    });

    test('names each grip for the place its row now stands in', async ({page}) => {
      const table = await tableWorlds.opened(page, stage);
      const hold = await table.holdRow(5);

      await hold.carryTo(table.row(/^this minute/));
      await hold.drop();

      await expect(table.gripIn(/^session/, 1)).toBeVisible();
    });

    test('keeps a moved row where the reader put it while trades keep arriving', async ({page}) => {
      const table = await tableWorlds.opened(page, stage);
      await table.moveRowByKey(5, 'ArrowUp');
      await expect.poll(() => table.rowOrder()).not.toEqual(tradersRows);
      const tradesBefore = await table.tradesIn(/^session/);

      await expect.poll(() => table.tradesIn(/^session/)).not.toBe(tradesBefore);

      expect(await table.rowOrder()).toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'session', 'this hour']);
    });

    test('moves a column dragged past its neighbor', async ({page}) => {
      const table = await tableWorlds.opened(page, stage);

      await table.dragColumnPast('trades', 'buys');

      await expect.poll(() => table.columnOrder()).toEqual(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
    });

    test('offers no sort menu and no resize handle', async ({page}) => {
      const table = await tableWorlds.opened(page, stage);

      await expect(table.columnControls()).toHaveCount(0);
    });

    test('writes a move into the address', async ({page}) => {
      const table = await tableWorlds.opened(page, stage);

      await table.moveRowByKey(5, 'ArrowUp');

      await expect(page).toHaveURL(/[?&]demos-rows=minute,five-minutes,fifteen-minutes,session,hour(&|$)/);
    });

    test('opens a copied link with its rows in the reader’s order', async ({page}) => {
      const table = await tableWorlds.opened(page, {
        ...stage,
        at: `${stage.at}&demos-rows=session,minute,five-minutes,fifteen-minutes,hour`
      });

      await expect.poll(() => table.rowOrder()).toEqual(sessionOnTop);
    });

    test('keeps a move through a reload', async ({page}) => {
      const table = await tableWorlds.opened(page, stage);
      await table.moveRowByKey(5, 'ArrowUp');
      await expect(page).toHaveURL(/[?&]demos-rows=/);

      await page.reload();

      await expect.poll(() => table.rowOrder())
        .toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'session', 'this hour']);
    });

    test('takes a drag past four rows back in one Back', async ({page}) => {
      const table = await tableWorlds.opened(page, stage);
      const hold = await table.holdRow(5);
      await hold.carryTo(table.row(/^this minute/));
      await hold.drop();
      await expect(page).toHaveURL(/[?&]demos-rows=session,minute,five-minutes,fifteen-minutes,hour(&|$)/);

      await page.goBack();

      await expect.poll(() => table.rowOrder()).toEqual(tradersRows);
    });

    test('takes a key move back on Back', async ({page}) => {
      const table = await tableWorlds.opened(page, stage);
      await table.moveRowByKey(5, 'ArrowUp');
      await expect(page).toHaveURL(/[?&]demos-rows=minute,five-minutes,fifteen-minutes,session,hour(&|$)/);

      await page.goBack();

      await expect.poll(() => table.rowOrder()).toEqual(tradersRows);
    });

    test('writes nothing for a drag that ends where it started', async ({page}) => {
      const table = await tableWorlds.opened(page, stage);
      const hold = await table.holdRow(3);
      await hold.drop();
      await table.moveRowByKey(3, 'ArrowUp');
      await expect(page).toHaveURL(/[?&]demos-rows=minute,fifteen-minutes,five-minutes,hour,session(&|$)/);

      await page.goBack();

      await expect(page).not.toHaveURL(/[?&]demos-rows=/);
    });
  });
}
