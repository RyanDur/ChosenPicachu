import {expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {partsPanel} from './__test_support/parts-panel';
import {dragSortTable, frameOf, market, partFoot, type Stage, tableWorlds} from './__test_support';

const held = 'The arrangement the store holds:';
const handed = 'The order the read hands the table:';

const tradersRows = 'this minute, last 5 minutes, last 15 minutes, this hour, session';
const byVolumeDescending = 'this hour, session, this minute, last 5 minutes, last 15 minutes';

const openedOnTwoTrades = async (page: Page, stage: Stage) => {
  await market(page).answers();
  await market(page).keepsItsFeedQuiet();
  const table = await tableWorlds.opened(page, stage);
  await expect(stage.holder(page).getByRole('row', {name: /^this hour/})).toContainText('0.35');
  return table;
};

for (const stage of tableWorlds.menuPart) {
  test.describe(`the part Order the rows by a measure in the ${stage.name} world`, {tag: '@desktop'}, () => {
    test('tells the measure the rows are ordered by', async ({page}) => {
      const table = await openedOnTwoTrades(page, stage);

      await table.sortBy('volume', 'descending');

      await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);
    });

    test('hands the table an order other than the trader’s rows while a measure orders them', async ({page}) => {
      const table = await openedOnTwoTrades(page, stage);

      await table.sortBy('volume', 'descending');

      await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(new RegExp(`Rows: ${tradersRows}\\. Ordered by: volume`));
      await expect(tableWorlds.rowsToldLine(page, handed)).toHaveText(`The order the read hands the table: ${byVolumeDescending}.`);
    });

    test('hands the table the trader’s rows again on reset', async ({page}) => {
      const table = await openedOnTwoTrades(page, stage);
      await table.sortBy('volume', 'descending');
      await expect(tableWorlds.rowsToldLine(page, handed)).toHaveText(`The order the read hands the table: ${byVolumeDescending}.`);

      await table.sortBy('volume', 'reset');

      await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: no measure\.$/);
      await expect(tableWorlds.rowsToldLine(page, handed)).toHaveText(`The order the read hands the table: ${tradersRows}.`);
    });

    test('ends the ordering when a row moves by its grip, and keeps the other rows where they were showing', async ({page}) => {
      const table = await openedOnTwoTrades(page, stage);
      await table.sortBy('volume', 'descending');
      await expect(tableWorlds.rowsToldLine(page, handed)).toHaveText(`The order the read hands the table: ${byVolumeDescending}.`);

      await table.moveRowByKey(1, 'ArrowDown');

      await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: no measure\.$/);
      await expect(tableWorlds.rowsToldLine(page, handed)).toHaveText(
        'The order the read hands the table: session, this hour, this minute, last 5 minutes, last 15 minutes.');
    });

    test('reports the ordering and its reset', async ({page}) => {
      const table = await openedOnTwoTrades(page, stage);

      await table.sortBy('volume', 'descending');
      await expect(table.moveReport()).toHaveText('volume sorted descending');
      await table.sortBy('volume', 'reset');

      await expect(table.moveReport()).toHaveText('volume sort reset');
    });
  });
}

for (const stage of tableWorlds.menuPart) {
  test.describe(`the part Order the rows by a measure, its table, in the ${stage.name} world`, {tag: '@desktop'}, () => {
    test('puts the row with the most volume on top when the reader orders by volume, largest first', async ({page}) => {
      const table = await openedOnTwoTrades(page, stage);

      await table.sortBy('volume', 'descending');

      await expect.poll(async () => (await table.rowOrder())[0]).toBe('this hour');
    });

    test('says in the volume header that the rows are ordered largest first', async ({page}) => {
      const table = await openedOnTwoTrades(page, stage);

      await table.sortBy('volume', 'descending');

      await expect(table.columnHeader('volume')).toHaveAttribute('aria-sort', 'descending');
    });

    test('gives back the rows the reader arranged when the reader chooses reset', async ({page}) => {
      const table = await openedOnTwoTrades(page, stage);
      await table.moveRowByKey(5, 'ArrowUp');
      await table.sortBy('volume', 'descending');
      await expect(table.columnHeader('volume')).toHaveAttribute('aria-sort', 'descending');

      await table.sortBy('volume', 'reset');

      await expect.poll(() => table.rowOrder())
        .toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'session', 'this hour']);
    });

    test('offers the menu in every measure’s header and none in the lookback’s', async ({page}) => {
      await openedOnTwoTrades(page, stage);
      const holder = stage.holder(page);

      await expect(holder.getByRole('button', {name: /^sort /})).toHaveCount(6);
      await expect(holder.getByRole('button', {name: 'sort lookback'})).toHaveCount(0);
    });

    test('offers no resize handle', async ({page}) => {
      await openedOnTwoTrades(page, stage);

      await expect(stage.holder(page).getByRole('button', {name: /^resize /})).toHaveCount(0);
    });

    test('still moves a row by its grip and a column past its neighbor', async ({page}) => {
      const table = await openedOnTwoTrades(page, stage);

      await table.moveRowByKey(5, 'ArrowUp');
      await table.dragColumnPast('trades', 'buys');

      await expect.poll(() => table.rowOrder())
        .toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'session', 'this hour']);
      await expect.poll(() => table.columnOrder())
        .toEqual(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
    });
  });
}

for (const stage of tableWorlds.menuPart) {
  test.describe(`the part Order the rows by a measure, its ordering in the address, in the ${stage.name} world`,
    {tag: '@desktop'}, () => {
      test('opens a copied link ordered by the measure it names', async ({page}) => {
        await market(page).answers();
        await market(page).keepsItsFeedQuiet();

        const table = await tableWorlds.opened(page, {...stage, at: `${stage.at}&demos-ordered=volume,descending`});

        await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);
        await expect(table.columnHeader('volume')).toHaveAttribute('aria-sort', 'descending');
      });

      test('keeps the ordering through a reload', async ({page}) => {
        const table = await openedOnTwoTrades(page, stage);
        await table.sortBy('volume', 'descending');
        await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);

        await page.reload();

        await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);
      });

      test('takes the ordering back on Back', async ({page}) => {
        const table = await openedOnTwoTrades(page, stage);
        await table.sortBy('volume', 'descending');
        await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);
        await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);

        await page.goBack();

        await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: no measure\.$/);
        await expect(tableWorlds.rowsToldLine(page, handed)).toHaveText(`The order the read hands the table: ${tradersRows}.`);
      });

      test('closes a sort menu left open on Back', async ({page}) => {
        const table = await openedOnTwoTrades(page, stage);
        await table.sortBy('volume', 'descending');
        await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);
        await table.sortToggle('volume').click();
        await expect(table.sortMenu('volume')).toBeVisible();

        await page.goBack();

        await expect(table.sortMenu('volume')).toBeHidden();
      });

      test('writes nothing when reset is chosen with nothing sorted', async ({page}) => {
        await page.goto('/ChosenPicachu/demos/tables/');
        const table = await openedOnTwoTrades(page, stage);
        await table.sortBy('volume', 'reset');
        await table.sortBy('trades', 'descending');
        await expect(page).toHaveURL(/[?&]demos-ordered=trades,descending(&|$)/);
        await page.goBack();
        await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: no measure\.$/);

        await page.goBack();

        await expect(page).toHaveURL(/\/demos\/tables\/$/);
      });

      test('writes nothing when the direction showing is chosen again', async ({page}) => {
        const table = await openedOnTwoTrades(page, stage);
        await table.sortBy('volume', 'descending');
        await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);
        await table.sortBy('volume', 'descending');
        await table.sortBy('trades', 'descending');
        await expect(page).toHaveURL(/[?&]demos-ordered=trades,descending(&|$)/);
        await page.goBack();
        await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);

        await page.goBack();

        await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: no measure\.$/);
      });

      test('forgets the ordering when a row moves by its grip, and keeps the order that was showing', async ({page}) => {
        const table = await openedOnTwoTrades(page, stage);
        await table.sortBy('volume', 'descending');
        await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);
        await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);
        await table.moveRowByKey(1, 'ArrowDown');
        await expect(page).not.toHaveURL(/[?&]demos-ordered=/);

        await page.reload();

        await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: no measure\.$/);
        await expect(tableWorlds.rowsToldLine(page, handed)).toHaveText(
          'The order the read hands the table: session, this hour, this minute, last 5 minutes, last 15 minutes.');
      });

      test('forgets the ordering when a row is carried away and home again, and one Back gives it back', async ({page}) => {
        const table = await openedOnTwoTrades(page, stage);
        await table.sortBy('volume', 'descending');
        await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);
        await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);
        const hold = await table.holdRow(1);
        await hold.carryTo(table.row(/^this minute/));
        await hold.carryHome();
        await hold.drop();
        await expect(page).not.toHaveURL(/[?&]demos-ordered=/);

        await page.reload();
        await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: no measure\.$/);
        await page.goBack();

        await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);
      });

      test('writes nothing when a row is lifted and put down without moving', async ({page}) => {
        const table = await openedOnTwoTrades(page, stage);
        await table.sortBy('volume', 'descending');
        await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);
        await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);
        const hold = await table.holdRow(1);
        await hold.drop();
        await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);

        await table.sortBy('trades', 'descending');

        await expect(page).toHaveURL(/[?&]demos-ordered=trades,descending(&|$)/);
        await expect(page).not.toHaveURL(/[?&]demos-rows=/);
      });

      test('forgets the ordering on reset', async ({page}) => {
        const table = await openedOnTwoTrades(page, stage);
        await table.sortBy('volume', 'descending');
        await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);
        await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);
        await table.sortBy('volume', 'reset');
        await expect(page).not.toHaveURL(/[?&]demos-ordered=/);

        await page.reload();

        await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: no measure\.$/);
      });
    });
}

test.describe('the part Order the rows by a measure in the vanilla world, its frame reloaded', {tag: '@desktop'}, () => {
  test('tells the rows the reloaded frame holds, still ordered by the measure the address names', async ({page}) => {
    const table = await openedOnTwoTrades(page, tableWorlds.menuPartInVanilla);
    await table.sortBy('volume', 'descending');
    await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);
    await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);

    await frameOf(tableWorlds.menuFrame(page).vanillaFrameShown).reload();

    await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);
    await expect(tableWorlds.rowsToldLine(page, handed)).toHaveText(`The order the read hands the table: ${byVolumeDescending}.`);
  });

  test('tells a sort made in the reloaded frame', async ({page}) => {
    const table = await openedOnTwoTrades(page, tableWorlds.menuPartInVanilla);
    await table.sortBy('volume', 'descending');
    await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);
    await frameOf(tableWorlds.menuFrame(page).vanillaFrameShown).reload();
    await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);

    await table.sortBy('trades', 'descending');

    await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: trades, descending\.$/);
  });
});

test.describe('the part Order the rows by a measure in the vanilla world, past the part Move a row', {tag: '@desktop'}, () => {
  test('keeps the ordering when a row on Move a row is lifted and put down without moving', async ({page}) => {
    const ordered = await openedOnTwoTrades(page, tableWorlds.menuPartInVanilla);
    await ordered.sortBy('volume', 'descending');
    await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);
    await partFoot(page).link('Previous: 7. Move a row').click();
    await expect(partsPanel(page).partTitled('Move a row')).toBeVisible();
    const [rowsMove] = tableWorlds.rowPart.filter(({name}) => name === 'vanilla');
    const moving = dragSortTable(page, rowsMove.holder(page));
    const hold = await moving.holdRow(1);
    await hold.drop();

    await partFoot(page).link('Next: 8. Order the rows by a measure').click();

    await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);
    await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);
  });
});

test.describe('the part Order the rows by a measure in the react world, past the part Move a row', {tag: '@desktop'}, () => {
  test('orders the rows by the address again after a row on Move a row is carried away and home', async ({page}) => {
    const [react] = tableWorlds.menuPart;
    const ordered = await openedOnTwoTrades(page, react);
    await ordered.sortBy('volume', 'descending');
    await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);
    await partFoot(page).link('Previous: 7. Move a row').click();
    await expect(partsPanel(page).partTitled('Move a row')).toBeVisible();
    const [rowsMove] = tableWorlds.rowPart.filter(({name}) => name === 'react');
    const moving = dragSortTable(page, rowsMove.holder(page));
    const hold = await moving.holdRow(1);
    await hold.carryTo(moving.row(/^last 15 minutes/));
    await hold.carryHome();
    await hold.drop();

    await partFoot(page).link('Next: 8. Order the rows by a measure').click();

    await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);
    await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);
  });
});

test.describe('the part Order the rows by a measure in the vanilla world, opened on columns the address carries',
  {tag: '@desktop'}, () => {
    test('tells the columns in the address’s order before any press', async ({page}) => {
      const {at, holder} = tableWorlds.menuPartInVanilla;
      await tableWorlds.opened(page, {at: `${at}&demos-columns=buys,trades,sells,volume,vwap`, holder});

      await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(
        /^The arrangement the store holds: columns: lookback, buys, trades, sells, volume, vwap, change\. /);
    });
  });
