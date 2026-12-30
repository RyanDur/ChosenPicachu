import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {columnHeaders, standInMarket, partFoot, siteFrame, tableWorlds} from './__test_support';

const moved = ['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change'];
const rowsMoved = ['this minute', 'last 5 minutes', 'session', 'last 15 minutes', 'this hour'];
const movedInTheAddress = 'demos-columns=buys,trades,sells,volume,vwap';

test('a trader arranges the live table: they move a column, move a row, order the rows by volume and narrow a column, and each part keeps what the last one left', {tag: ['@iPhone', '@desktop', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  const {card} = tableWorlds.card(page);
  await standInMarket(page).answers();
  await standInMarket(page).keepsItsFeedQuiet();
  const table = await tableWorlds.opened(page, tableWorlds.columnPartInReact);

  await test.step('drags a column past its neighbor, and the address keeps the order', async () => {
    const hold = await table.holdColumn('trades');
    await hold.carryTo(table.columnHeader('buys'));
    await hold.drop();

    await columnHeaders.inOrder(card, moved);
    await expect(page).toHaveURL(new RegExp(`[?&]${movedInTheAddress}(&|$)`));
  });

  await test.step('drags the bottom row to the top, and reads what the grab measured and where the row landed', async () => {
    await partFoot(page).link('Next: 7. Move a row').click();
    await expect(page).toHaveURL(new RegExp(`/demos/tables/row/\\?.*${movedInTheAddress}`));
    await siteFrame(page).hydrated();
    await columnHeaders.inOrder(card, moved);
    await table.bringGripToTheMiddle(5);
    const rowsBeforeTheGrab = await tableWorlds.rowsAsTold(page, tableWorlds.rowPartInReact);

    const hold = await table.holdRow(5);
    await expect(tableWorlds.movedRowsToldLine(page, 'Read at the grab:'))
      .toHaveText(`Read at the grab: ${rowsBeforeTheGrab} The drag takes no more measurements.`);
    await hold.carryTo(table.row(/^this minute/));
    await hold.drop();

    await expect.poll(table.rowOrder)
      .toEqual(['session', 'this minute', 'last 5 minutes', 'last 15 minutes', 'this hour']);
    await expect(tableWorlds.movedRowsToldLine(page, 'The move report, which a screen reader announces:'))
      .toHaveText('The move report, which a screen reader announces: session moved to 1 of 5');
    await expect(page).toHaveURL(/[?&]demos-rows=session,minute,five-minutes,fifteen-minutes,hour(&|$)/);
  });

  await test.step('takes the drag back in one Back, and walks the row up two places with one focus on its grip', async () => {
    await page.goBack();
    await expect.poll(table.rowOrder)
      .toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session']);

    await table.moveRowByKey(5, 'ArrowUp');
    await expect.poll(table.rowOrder)
      .toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'session', 'this hour']);
    await page.keyboard.press('ArrowUp');

    await expect.poll(table.rowOrder).toEqual(rowsMoved);
  });

  const rowsByVolume = await test.step('orders the rows by volume, largest first', async () => {
    await partFoot(page).link('Next: 8. Order the rows by a measure').click();
    await expect(page).toHaveURL(new RegExp(`/demos/tables/menu/\\?.*${movedInTheAddress}`));
    await siteFrame(page).hydrated();
    await columnHeaders.inOrder(card, moved);
    await expect(table.row(/^this hour/)).toContainText('0.35');
    const told = tableWorlds.rowsToldLine(page, 'The arrangement the store holds:');
    await expect(told).toHaveText(new RegExp(`Rows: ${rowsMoved.join(', ')}\\. Ordered by: no measure\\.$`));

    await table.sortBy('volume', 'descending');

    await expect(told).toHaveText(/Ordered by: volume, descending\.$/);
    await expect.poll(async () => new Set((await table.rowOrder()).slice(0, 2))).toEqual(new Set(['this hour', 'session']));
    return table.rowOrder();
  });

  await test.step('drags a column’s edge, which narrows it and widens its neighbor, in the order they left the columns', async () => {
    await partFoot(page).link('Next: 9. Widen a column').click();
    await expect(page).toHaveURL(new RegExp(`/demos/tables/resize/\\?.*${movedInTheAddress}`));
    await siteFrame(page).hydrated();
    await columnHeaders.inOrder(card, moved);
    await expect.poll(table.rowOrder).toEqual(rowsByVolume);
    const held = await table.holdHandle('trades');
    const {width, neighborWidth} = await table.drawnWidths('trades', 'sells');

    await held.carryTo(-30);
    await held.letGo();

    await expect.poll(() => table.drawnWidth('trades')).toBeLessThan(width);
    await expect.poll(() => table.drawnWidth('sells')).toBeGreaterThan(neighborWidth);
  });
});
