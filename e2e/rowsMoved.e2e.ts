import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {tableWorlds} from './__test_support';

const tradersRows = ['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session'];
const sessionOnTop = ['session', 'this minute', 'last 5 minutes', 'last 15 minutes', 'this hour'];

test('a reader of Move a row in the vanilla world drags the bottom row to the top, reads what the page tells of it, and finds it there after a reload, until Back takes it back and an arrow key moves it again', {tag: ['@desktop', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  const stage = tableWorlds.rowPartInVanilla;
  const table = await tableWorlds.opened(page, stage);
  const rowsHeld = tableWorlds.movedRowsToldLine(page, 'The arrangement the store holds:');
  await table.bringGripToTheMiddle(5);
  const rowsBeforeTheGrab = await tableWorlds.rowsAsTold(page, stage);
  const hold = await table.holdRow(5);

  await test.step('at the grab, tells where the rows start and how tall they are', async () => {
    await expect.soft(tableWorlds.movedRowsToldLine(page, 'Measured at the grab:'))
      .toHaveText(`Measured at the grab: ${rowsBeforeTheGrab} The drag takes no more measurements.`);
  });

  await test.step('while the row is held, tells the rows in the order it has reached', async () => {
    await hold.carryTo(table.row(/^this minute/));
    await expect.soft(rowsHeld).toHaveText(new RegExp(`Rows: ${sessionOnTop.join(', ')}\\.$`));
  });

  await test.step('once it is let go, keeps the row there and reports where it landed', async () => {
    await hold.drop();
    await expect(tableWorlds.movedRowsToldLine(page, 'The move report, which a screen reader announces:'))
      .toHaveText('The move report, which a screen reader announces: session moved to 1 of 5');
    await expect(rowsHeld).toHaveText(new RegExp(`Rows: ${sessionOnTop.join(', ')}\\.$`));
    await expect.poll(table.rowOrder).toEqual(sessionOnTop);
    await expect(page).toHaveURL(/[?&]demos-rows=session,minute,five-minutes,fifteen-minutes,hour(&|$)/);
  });

  await test.step('a reload keeps the move, and one Back takes it back', async () => {
    await page.reload();
    await expect.poll(table.rowOrder).toEqual(sessionOnTop);

    await page.goBack();
    await expect.poll(table.rowOrder).toEqual(tradersRows);
  });

  await test.step('an arrow on its grip moves it up one, and a reload keeps that too', async () => {
    await table.moveRowByKey(5, 'ArrowUp');
    await expect(page).toHaveURL(/[?&]demos-rows=minute,five-minutes,fifteen-minutes,session,hour(&|$)/);

    await page.reload();

    await expect.poll(table.rowOrder).toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'session', 'this hour']);
  });
});
