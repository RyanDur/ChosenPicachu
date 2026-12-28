import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {columnHeaders, partFoot, siteFrame, tableWorlds} from './__test_support';

const keptOrder = 'demos-columns=vwap,trades,buys,sells,volume';

test.describe('the part Move a column keeps the reader’s order in the address', {tag: '@desktop'}, () => {
  test('writes a move in the React world into the address', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
    const table = await tableWorlds.opened(page, tableWorlds.columnPartInReact);
    const hold = await table.holdColumn('trades');

    await hold.carryTo(table.columnHeader('buys'));
    await hold.drop();

    await expect(page).toHaveURL(/[?&]demos-columns=buys,trades,sells,volume,vwap(&|$)/);
  });

  test('keeps a copied link’s order in the address once the vanilla frame stands, and tells it', {tag: '@webkit'}, async ({page}) => {
    await tableWorlds.opened(page, {
      ...tableWorlds.columnPartInVanilla,
      at: `${tableWorlds.columnPartInVanilla.at}&${keptOrder}`
    });
    await columnHeaders.inOrder(tableWorlds.columnPartInVanilla.holder(page),
      ['lookback', 'vwap', 'trades', 'buys', 'sells', 'volume', 'change']);

    await expect(page).toHaveURL(/[?&]demos-columns=vwap,trades,buys,sells,volume(&|$)/);
    await expect(tableWorlds.toldLine(page, 'The arrangement the store holds:')).toHaveText(
      'The arrangement the store holds: lookback, vwap, trades, buys, sells, volume, change');
  });

  for (const [world, part] of [['React', tableWorlds.columnPartInReact], ['vanilla', tableWorlds.columnPartInVanilla]] as const) {
    test(`takes a drag past four columns back in one Back in the ${world} world`, {tag: '@webkit'}, async ({page}) => {
      const table = await tableWorlds.opened(page, part);
      await table.dragColumnPast('trades', 'vwap');
      await columnHeaders.inOrder(part.holder(page),
        ['lookback', 'buys', 'sells', 'volume', 'vwap', 'trades', 'change']);
      await expect(page).toHaveURL(/[?&]demos-columns=buys,sells,volume,vwap,trades(&|$)/);

      await page.goBack();

      await columnHeaders.inOrder(part.holder(page),
        ['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
    });

    test(`takes a move and its quick undo back one at a time in the ${world} world`, {tag: '@webkit'}, async ({page}) => {
      const table = await tableWorlds.opened(page, part);

      await table.moveColumnByKey('trades', 'ArrowRight');
      await page.keyboard.press('ArrowLeft');
      await columnHeaders.inOrder(part.holder(page),
        ['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
      await expect(page).toHaveURL(/[?&]demos-columns=trades,buys,sells,volume,vwap(&|$)/);

      await page.goBack();

      await columnHeaders.inOrder(part.holder(page),
        ['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
    });

    test(`lets Back take the order while a column is held, and the release writes nothing, in the ${world} world`, {tag: '@webkit'},
      async ({page}) => {
        const table = await tableWorlds.opened(page, part);
        await table.moveColumnByKey('vwap', 'ArrowLeft');
        await expect(page).toHaveURL(/[?&]demos-columns=trades,buys,sells,vwap,volume(&|$)/);
        const hold = await table.holdColumn('trades');
        await hold.carryTo(table.columnHeader('buys'));

        await page.goBack();
        await columnHeaders.inOrder(part.holder(page),
          ['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
        await hold.drop();

        await expect(page).not.toHaveURL(/[?&]demos-columns=/);
        await columnHeaders.inOrder(part.holder(page),
          ['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
      });
  }

  test('carries a moved order along the parts to the table that widens its columns', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
    const table = await tableWorlds.opened(page, tableWorlds.columnPartInReact);
    const hold = await table.holdColumn('trades');
    await hold.carryTo(table.columnHeader('buys'));
    await hold.drop();
    await expect(page).toHaveURL(/[?&]demos-columns=buys,trades,sells,volume,vwap(&|$)/);

    await partFoot(page).link('Next: 7. Move a row').click();
    await expect(page).toHaveURL(/\/demos\/tables\/row\/\?.*demos-columns=buys,trades,sells,volume,vwap/);
    await siteFrame(page).hydrated();

    await partFoot(page).link('Next: 8. Order the rows by a measure').click();
    await expect(page).toHaveURL(/\/demos\/tables\/menu\/\?.*demos-columns=buys,trades,sells,volume,vwap/);
    await siteFrame(page).hydrated();

    await partFoot(page).link('Next: 9. Widen a column').click();
    await expect(page).toHaveURL(/\/demos\/tables\/resize\/\?.*demos-columns=buys,trades,sells,volume,vwap/);
    await siteFrame(page).hydrated();

    await columnHeaders.inOrder(tableWorlds.card(page).card,
      ['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
  });
});
