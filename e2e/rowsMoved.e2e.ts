import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {tableWorlds} from './__test_support';

const tradersRows = ['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session'];
const sessionOnTop = ['session', 'this minute', 'last 5 minutes', 'last 15 minutes', 'this hour'];
const [, vanilla] = tableWorlds.rowPart;

for (const stage of tableWorlds.rowPart) {
  test.describe(`the part Move a row in the ${stage.name} world`, {tag: '@desktop'}, () => {
    test('puts the bottom row on top when the reader drags it there by its grip', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
      const table = await tableWorlds.opened(page, stage);
      const hold = await table.holdRow(5);

      await hold.carryTo(table.row(/^this minute/));
      await hold.drop();

      await expect.poll(() => table.rowOrder()).toEqual(sessionOnTop);
    });

    test('tells where the rows started and how tall they were when the reader grabbed a grip', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
      const table = await tableWorlds.opened(page, stage);
      await table.bringGripToTheMiddle(5);
      const rowsBeforeTheGrab = await tableWorlds.rowsAsTold(page, stage);

      await table.holdRow(5);

      await expect(tableWorlds.movedRowsToldLine(page, stage.grabLabel))
        .toHaveText(`${stage.grabLabel} ${rowsBeforeTheGrab} The drag takes no more measurements.`);
    });

    test('reports where the moved row landed', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
      const table = await tableWorlds.opened(page, stage);
      const hold = await table.holdRow(5);

      await hold.carryTo(table.row(/^this minute/));
      await hold.drop();

      await expect(tableWorlds.movedRowsToldLine(page, 'The move report, which a screen reader announces:'))
        .toHaveText('The move report, which a screen reader announces: session moved to 1 of 5');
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
  });
}

test.describe('the part Move a row in the vanilla world', {tag: '@desktop'}, () => {
  test('tells the rows in the order the reader moves them to, while one is held and once it is let go', async ({page}) => {
    const table = await tableWorlds.opened(page, vanilla);
    const hold = await table.holdRow(5);
    const told = tableWorlds.movedRowsToldLine(page, 'The arrangement the store holds:');

    await hold.carryTo(table.row(/^this minute/));
    await expect(told).toHaveText(new RegExp(`Rows: ${sessionOnTop.join(', ')}\\.$`));
    await hold.drop();

    await expect(told).toHaveText(new RegExp(`Rows: ${sessionOnTop.join(', ')}\\.$`));
  });

  test('keeps a move through a reload', async ({page}) => {
    const table = await tableWorlds.opened(page, vanilla);
    await table.moveRowByKey(5, 'ArrowUp');
    await expect(page).toHaveURL(/[?&]demos-rows=/);

    await page.reload();

    await expect.poll(() => table.rowOrder())
      .toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'session', 'this hour']);
  });
});
