import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {dragSortTable, partFoot, siteFrame, tableWorlds} from './__test_support';

const keptOrder = 'demos-columns=vwap,trades,buys,sells,volume';

test.describe('the part Move a column keeps the reader’s order in the address', {tag: '@desktop'}, () => {
  test('opens a copied link with its order in the React world', async ({page}) => {
    const table = await tableWorlds.opened(page, {
      ...tableWorlds.columnPartInReact,
      at: `${tableWorlds.columnPartInReact.at}&${keptOrder}`
    });

    await expect.poll(() => table.columnOrder())
      .toEqual(['lookback', 'vwap', 'trades', 'buys', 'sells', 'volume', 'change']);
  });

  test('opens a copied link with its order in the vanilla world', async ({page}) => {
    const table = await tableWorlds.opened(page, {
      ...tableWorlds.columnPart,
      at: `${tableWorlds.columnPart.at}&${keptOrder}`
    });

    await expect.poll(() => table.columnOrder())
      .toEqual(['lookback', 'vwap', 'trades', 'buys', 'sells', 'volume', 'change']);
  });

  test('writes a move in the React world into the address', async ({page}) => {
    const table = await tableWorlds.opened(page, tableWorlds.columnPartInReact);
    const hold = await table.holdColumn('trades');

    await hold.carryTo(table.columnHeader('buys'));
    await hold.drop();

    await expect(page).toHaveURL(/[?&]demos-columns=buys,trades,sells,volume,vwap(&|$)/);
  });

  test('writes a move in the vanilla world into the address', async ({page}) => {
    const table = await tableWorlds.opened(page, tableWorlds.columnPart);
    const hold = await table.holdColumn('trades');

    await hold.carryTo(table.columnHeader('buys'));
    await hold.drop();

    await expect(page).toHaveURL(/[?&]demos-columns=buys,trades,sells,volume,vwap(&|$)/);
  });

  test('keeps a copied link’s order in the address once the vanilla frame stands', async ({page}) => {
    const table = await tableWorlds.opened(page, {
      ...tableWorlds.columnPart,
      at: `${tableWorlds.columnPart.at}&${keptOrder}`
    });
    await expect.poll(() => table.columnOrder())
      .toEqual(['lookback', 'vwap', 'trades', 'buys', 'sells', 'volume', 'change']);

    await expect(page).toHaveURL(/[?&]demos-columns=vwap,trades,buys,sells,volume(&|$)/);
  });

  test('carries a moved order along the parts to the table that widens its columns', async ({page}) => {
    const table = await tableWorlds.opened(page, tableWorlds.columnPartInReact);
    const hold = await table.holdColumn('trades');
    await hold.carryTo(table.columnHeader('buys'));
    await hold.drop();
    await expect(page).toHaveURL(/[?&]demos-columns=buys,trades,sells,volume,vwap(&|$)/);

    for (const part of ['row', 'menu', 'resize']) {
      await partFoot(page).links().filter({hasText: /^Next: /}).click();
      await expect(page).toHaveURL(new RegExp(`/demos/tables/${part}/\\?.*demos-columns=buys,trades,sells,volume,vwap`));
      await siteFrame(page).hydrated();
    }

    const widened = dragSortTable(page, tableWorlds.card(page).card);
    await expect.poll(() => widened.columnOrder())
      .toEqual(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
  });
});
