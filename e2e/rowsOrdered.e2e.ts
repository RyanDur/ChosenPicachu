import {expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {partsPanel} from './__test_support/partsPanel';
import {dragSortTable, frameOf, market, partFoot, type Stage, tableWorlds} from './__test_support';

const held = 'The arrangement the store holds:';
const handed = 'The order the read hands the table:';

const tradersRows = 'this minute, last 5 minutes, last 15 minutes, this hour, session';
const byVolumeDescending = 'this hour, session, this minute, last 5 minutes, last 15 minutes';
const [react] = tableWorlds.menuPart;

const openedOnTwoTrades = async (page: Page, stage: Stage) => {
  await market(page).answers();
  await market(page).keepsItsFeedQuiet();
  const table = await tableWorlds.opened(page, stage);
  await expect(table.row(/^this hour/)).toContainText('0.35');
  return table;
};

test.describe('the part Order the rows by a measure, its table, in the react world', {tag: '@desktop'}, () => {
  test('puts the row with the most volume on top when the reader orders by volume, largest first', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
    const table = await openedOnTwoTrades(page, react);

    await table.sortBy('volume', 'descending');

    await expect.poll(async () => (await table.rowOrder())[0]).toBe('this hour');
  });
});

for (const stage of tableWorlds.menuPart) {
  test.describe(`the part Order the rows by a measure, its ordering in the address, in the ${stage.name} world`,
    {tag: '@desktop'}, () => {
      test('forgets the ordering when a row is carried away and home again, and one Back gives back the ordering and the rows', async ({page}) => {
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
        await expect(tableWorlds.rowsToldLine(page, held))
          .toHaveText(new RegExp(`Rows: ${byVolumeDescending}\\. Ordered by: no measure\\.$`));
        await page.goBack();

        await expect(tableWorlds.rowsToldLine(page, held))
          .toHaveText(new RegExp(`Rows: ${tradersRows}\\. Ordered by: volume, descending\\.$`));
      });
    });
}

test.describe('the part Order the rows by a measure, its ordering in the address, in the vanilla world',
  {tag: '@desktop'}, () => {
    test('keeps the ordering through a reload', async ({page}) => {
      const table = await openedOnTwoTrades(page, tableWorlds.menuPartInVanilla);
      await table.sortBy('volume', 'descending');
      await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);

      await page.reload();

      await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);
      await expect(table.columnHeader('volume')).toHaveAttribute('aria-sort', 'descending');
      await expect.poll(async () => (await table.rowOrder())[0]).toBe('this hour');
    });

    test('takes the ordering back on Back', async ({page}) => {
      const table = await openedOnTwoTrades(page, tableWorlds.menuPartInVanilla);
      await table.sortBy('volume', 'descending');
      await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);
      await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);

      await page.goBack();

      await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: no measure\.$/);
      await expect(tableWorlds.rowsToldLine(page, handed)).toHaveText(`The order the read hands the table: ${tradersRows}.`);
    });

    test('closes a sort menu left open on Back', async ({page}) => {
      const table = await openedOnTwoTrades(page, tableWorlds.menuPartInVanilla);
      await table.sortBy('volume', 'descending');
      await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);
      await table.sortToggle('volume').click();
      await expect(table.sortMenu('volume')).toBeVisible();

      await page.goBack();

      await expect(table.sortMenu('volume')).toBeHidden();
    });

    test('writes nothing when reset is chosen with nothing sorted', async ({page}) => {
      await page.goto('/ChosenPicachu/demos/tables/');
      const table = await openedOnTwoTrades(page, tableWorlds.menuPartInVanilla);
      await table.sortBy('volume', 'reset');
      await table.sortBy('trades', 'descending');
      await expect(page).toHaveURL(/[?&]demos-ordered=trades,descending(&|$)/);
      await page.goBack();
      await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: no measure\.$/);

      await page.goBack();

      await expect(page).toHaveURL(/\/demos\/tables\/$/);
    });

    test('forgets the ordering when a row moves by its grip, and keeps the order that was showing', async ({page}) => {
      const table = await openedOnTwoTrades(page, tableWorlds.menuPartInVanilla);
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

    test('forgets the ordering on reset', async ({page}) => {
      const table = await openedOnTwoTrades(page, tableWorlds.menuPartInVanilla);
      await table.sortBy('volume', 'descending');
      await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);
      await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);
      await table.sortBy('volume', 'reset');
      await expect(page).not.toHaveURL(/[?&]demos-ordered=/);

      await page.reload();

      await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: no measure\.$/);
    });
  });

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

test.describe('the part Order the rows by a measure in the vanilla world, opened on columns the address carries',
  {tag: '@desktop'}, () => {
    test('tells the columns in the address’s order before any press', async ({page}) => {
      const {at, holder} = tableWorlds.menuPartInVanilla;
      await tableWorlds.opened(page, {at: `${at}&demos-columns=buys,trades,sells,volume,vwap`, holder});

      await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(
        /^The arrangement the store holds: columns: lookback, buys, trades, sells, volume, vwap, change\. /);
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
