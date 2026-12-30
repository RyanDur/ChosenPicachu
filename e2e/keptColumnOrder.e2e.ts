import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {boxOf, columnHeaders, pillSwitch, tableWorlds} from './__test_support';

const dealtOrder = ['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change'];
const linkedOrder = ['lookback', 'vwap', 'trades', 'buys', 'sells', 'volume', 'change'];
const held = 'The arrangement the store holds:';

test('a reader who opens a copied link on Move a column in the vanilla world finds its order, reads what a drag measured and where it landed, and keeps the new order in React', {tag: ['@desktop', '@webkit']}, async ({page}) => {
  const {at, holder} = tableWorlds.columnPartInVanilla;
  const {vanillaView, vanillaTable} = tableWorlds.columnFrame(page);
  const table = await tableWorlds.opened(page, {at: `${at}&demos-columns=vwap,trades,buys,sells,volume`, holder});

  await test.step('the link’s order stands in the frame, in the address and under the table', async () => {
    await columnHeaders.inOrder(holder(page), linkedOrder);
    await expect(tableWorlds.toldLine(page, held)).toHaveText(`${held} ${linkedOrder.join(', ')}`);
    await expect(page).toHaveURL(/[?&]demos-columns=vwap,trades,buys,sells,volume(&|$)/);
  });

  await test.step('a drag tells what it measured at the grab, in whole pixels, then the order and the move report', async () => {
    const frameStart = await boxOf(vanillaView);
    const shown = await boxOf(vanillaTable);
    const widths = await Promise.all(linkedOrder.map(async name =>
      Math.round((await boxOf(table.columnHeader(name))).width)));

    const hold = await table.holdColumn('trades');
    await expect(tableWorlds.toldLine(page, 'Measured at the grab:')).toHaveText(
      `Measured at the grab: the table starts ${Math.round(shown.x - frameStart.x)}px from the left, and its columns are ${widths.join(', ')}px wide. The drag takes no more measurements.`);
    await hold.carryTo(table.columnHeader('buys'));
    await hold.drop();

    await expect(tableWorlds.toldLine(page, held)).toHaveText(`${held} lookback, vwap, buys, trades, sells, volume, change`);
    await expect(tableWorlds.toldLine(page, 'The move report, which a screen reader announces:')).toHaveText(
      'The move report, which a screen reader announces: trades moved to column 4 of 7');
    await expect(page).toHaveURL(/[?&]demos-columns=vwap,buys,trades,sells,volume(&|$)/);
  });

  await test.step('the React table takes the order the reader left', async () => {
    await pillSwitch(page, 'world').choose('React');

    await columnHeaders.inOrder(tableWorlds.card(page).card, ['lookback', 'vwap', 'buys', 'trades', 'sells', 'volume', 'change']);
    await expect(tableWorlds.toldLine(page, held)).toHaveText(`${held} lookback, vwap, buys, trades, sells, volume, change`);
  });
});

for (const [world, part] of [['React', tableWorlds.columnPartInReact], ['vanilla', tableWorlds.columnPartInVanilla]] as const) {
  test(`Back takes a reader’s column moves back one at a time in the ${world} world: a drag past four columns, a move and its quick undo, and a move made before the column they hold`, {tag: ['@desktop', '@webkit']}, async ({page}) => {
    const table = await tableWorlds.opened(page, part);
    const columns = part.holder(page);

    await test.step('a drag past four columns goes back in one Back', async () => {
      await table.dragColumnPast('trades', 'vwap');
      await columnHeaders.inOrder(columns, ['lookback', 'buys', 'sells', 'volume', 'vwap', 'trades', 'change']);
      await expect(page).toHaveURL(/[?&]demos-columns=buys,sells,volume,vwap,trades(&|$)/);

      await page.goBack();

      await columnHeaders.inOrder(columns, dealtOrder);
    });

    await test.step('a move and its quick undo go back one at a time', async () => {
      await table.moveColumnByKey('trades', 'ArrowRight');
      await page.keyboard.press('ArrowLeft');
      await columnHeaders.inOrder(columns, dealtOrder);
      await expect(page).toHaveURL(/[?&]demos-columns=trades,buys,sells,volume,vwap(&|$)/);

      await page.goBack();
      await columnHeaders.inOrder(columns, ['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);

      await page.goBack();
      await columnHeaders.inOrder(columns, dealtOrder);
    });

    await test.step('Back takes the order from under a held column, and the release writes nothing', async () => {
      await table.moveColumnByKey('vwap', 'ArrowLeft');
      await expect(page).toHaveURL(/[?&]demos-columns=trades,buys,sells,vwap,volume(&|$)/);
      const hold = await table.holdColumn('trades');
      await hold.carryTo(table.columnHeader('buys'));

      await page.goBack();
      await columnHeaders.inOrder(columns, dealtOrder);
      await hold.drop();
      await table.moveColumnByKey('sells', 'ArrowLeft');

      await expect(page).toHaveURL(/[?&]demos-columns=trades,sells,buys,volume,vwap(&|$)/);
      await page.goBack();
      await columnHeaders.inOrder(columns, dealtOrder);
      await expect(page).not.toHaveURL(/[?&]demos-columns=/);
    });
  });
}
