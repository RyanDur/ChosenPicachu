import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {columnHeaders, partFoot, siteFrame, tableWorlds} from './__test_support';

const keptOrder = 'demos-columns=vwap,trades,buys,sells,volume';

test.describe('the part Move a column keeps the reader’s order in the address', {tag: '@desktop'}, () => {
  test('opens a copied link with its order in the React world', async ({page}) => {
    await tableWorlds.opened(page, {
      ...tableWorlds.columnPartInReact,
      at: `${tableWorlds.columnPartInReact.at}&${keptOrder}`
    });

    await columnHeaders.inOrder(tableWorlds.columnPartInReact.holder(page),
      ['lookback', 'vwap', 'trades', 'buys', 'sells', 'volume', 'change']);
  });

  test('opens a copied link with its order in the vanilla world', async ({page}) => {
    await tableWorlds.opened(page, {
      ...tableWorlds.columnPart,
      at: `${tableWorlds.columnPart.at}&${keptOrder}`
    });

    await columnHeaders.inOrder(tableWorlds.columnPart.holder(page),
      ['lookback', 'vwap', 'trades', 'buys', 'sells', 'volume', 'change']);
  });

  test('writes a move in the React world into the address', {tag: ['@chromium', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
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

  test('keeps a copied link’s order in the address once the vanilla frame stands', {tag: '@webkit'}, async ({page}) => {
    await tableWorlds.opened(page, {
      ...tableWorlds.columnPart,
      at: `${tableWorlds.columnPart.at}&${keptOrder}`
    });
    await columnHeaders.inOrder(tableWorlds.columnPart.holder(page),
      ['lookback', 'vwap', 'trades', 'buys', 'sells', 'volume', 'change']);

    await expect(page).toHaveURL(/[?&]demos-columns=vwap,trades,buys,sells,volume(&|$)/);
  });

  for (const [world, part] of [['React', tableWorlds.columnPartInReact], ['vanilla', tableWorlds.columnPart]] as const) {
    test(`takes a drag past four columns back in one Back in the ${world} world`, {tag: ['@chromium', '@webkit']}, async ({page}) => {
      const table = await tableWorlds.opened(page, part);
      await table.dragColumnPast('trades', 'vwap');
      await columnHeaders.inOrder(part.holder(page),
        ['lookback', 'buys', 'sells', 'volume', 'vwap', 'trades', 'change']);
      await expect(page).toHaveURL(/[?&]demos-columns=buys,sells,volume,vwap,trades(&|$)/);

      await page.goBack();

      await columnHeaders.inOrder(part.holder(page),
        ['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
    });

    test(`ends three quick key moves on the last, and Back takes the last one back, in the ${world} world`, {tag: ['@chromium', '@webkit']},
      async ({page}) => {
        const table = await tableWorlds.opened(page, part);

        await table.moveColumnByKey('trades', 'ArrowRight');
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('ArrowRight');

        await columnHeaders.inOrder(part.holder(page),
          ['lookback', 'buys', 'sells', 'volume', 'trades', 'vwap', 'change']);
        await expect(page).toHaveURL(/[?&]demos-columns=buys,sells,volume,trades,vwap(&|$)/);

        await page.goBack();

        await columnHeaders.inOrder(part.holder(page),
          ['lookback', 'buys', 'sells', 'trades', 'volume', 'vwap', 'change']);
      });

    test(`takes a move and its quick undo back one at a time in the ${world} world`, {tag: ['@chromium', '@webkit']}, async ({page}) => {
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

    test(`ignores an arrow key while a column is held in the ${world} world`, async ({page}) => {
      const table = await tableWorlds.opened(page, part);
      const hold = await table.holdColumn('trades');
      await page.keyboard.press('ArrowRight');
      await hold.drop();
      await table.moveColumnByKey('trades', 'ArrowRight');
      await expect(page).toHaveURL(/[?&]demos-columns=buys,trades,sells,volume,vwap(&|$)/);

      await page.goBack();

      await expect(page).not.toHaveURL(/[?&]demos-columns=/);
    });

    test(`walks no other column by key while one is held in the ${world} world`, async ({page}) => {
      const table = await tableWorlds.opened(page, part);
      const hold = await table.holdColumn('trades');
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowRight');
      await hold.drop();
      await table.moveColumnByKey('trades', 'ArrowRight');

      await expect(page).toHaveURL(/[?&]demos-columns=buys,trades,sells,volume,vwap(&|$)/);
      await columnHeaders.inOrder(part.holder(page), ['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
    });

    test(`lets Back take the order while a column is held, and the release writes nothing, in the ${world} world`, {tag: ['@chromium', '@webkit']},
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

    test(`writes nothing for a drag that ends where it started in the ${world} world`, async ({page}) => {
      const table = await tableWorlds.opened(page, part);
      const hold = await table.holdColumn('trades');
      await hold.drop();
      await table.moveColumnByKey('trades', 'ArrowRight');
      await expect(page).toHaveURL(/[?&]demos-columns=buys,trades,sells,volume,vwap(&|$)/);

      await page.goBack();

      await expect(page).not.toHaveURL(/[?&]demos-columns=/);
    });
  }

  test('carries a moved order along the parts to the table that widens its columns', {tag: ['@chromium', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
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
