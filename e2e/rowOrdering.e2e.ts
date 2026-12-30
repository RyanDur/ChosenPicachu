import {expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {partsPanel} from './__test_support/partsPanel';
import {dragSortTable, frameDocument, standInMarket, partFoot, type Stage, tableWorlds} from './__test_support';

const held = 'The arrangement the store holds:';
const handed = 'The order the read hands the table:';

const tradersRows = 'this minute, last 5 minutes, last 15 minutes, this hour, session';
const byVolumeDescending = 'this hour, session, this minute, last 5 minutes, last 15 minutes';
const openedOnTwoTrades = async (page: Page, stage: Stage) => {
  await standInMarket(page).answers();
  await standInMarket(page).keepsItsFeedQuiet();
  const table = await tableWorlds.opened(page, stage);
  await expect(table.row(/^this hour/)).toContainText('0.35');
  return table;
};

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

test('a reader of Order the rows by a measure in the vanilla world finds the columns their link names, takes an ordering back with Back, keeps one through a reload, and forgets it with reset', {tag: '@desktop'}, async ({page}) => {
  const {at, holder} = tableWorlds.menuPartInVanilla;
  const told = tableWorlds.rowsToldLine(page, held);
  const table = await openedOnTwoTrades(page, {name: 'vanilla', at: `${at}&demos-columns=buys,trades,sells,volume,vwap`, holder});

  await test.step('tells the columns in the link’s order before any press', async () => {
    await expect.soft(told).toHaveText(
      /^The arrangement the store holds: columns: lookback, buys, trades, sells, volume, vwap, change\. /);
  });

  await test.step('Back takes the ordering, and closes a sort menu left open', async () => {
    await table.sortBy('volume', 'descending');
    await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);
    await expect(told).toHaveText(/Ordered by: volume, descending\.$/);
    await table.sortToggle('volume').click();
    await expect(table.sortMenu('volume')).toBeVisible();

    await page.goBack();

    await expect(table.sortMenu('volume')).toBeHidden();
    await expect(told).toHaveText(/Ordered by: no measure\.$/);
    await expect.soft(tableWorlds.rowsToldLine(page, handed)).toHaveText(`${handed} ${tradersRows}.`);
  });

  await test.step('a reload keeps the ordering', async () => {
    await table.sortBy('volume', 'descending');
    await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);

    await page.reload();

    await expect(told).toHaveText(/Ordered by: volume, descending\.$/);
    await expect(table.columnHeader('volume')).toHaveAttribute('aria-sort', 'descending');
    await expect.poll(async () => new Set((await table.rowOrder()).slice(0, 2))).toEqual(new Set(['this hour', 'session']));
  });

  await test.step('reset forgets the ordering, and a reload doesn’t bring it back', async () => {
    await table.sortBy('volume', 'reset');
    await expect(page).not.toHaveURL(/[?&]demos-ordered=/);

    await page.reload();

    await expect(told).toHaveText(/Ordered by: no measure\.$/);
  });
});

test('a reader of Order the rows by a measure in the vanilla world who resets a table with nothing sorted finds nothing of it on Back', {tag: '@desktop'}, async ({page}) => {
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

test('a reader of Order the rows by a measure in the vanilla world who reloads its frame keeps their ordering, sorts again, and ends the sort by moving a row, which keeps the order showing', {tag: '@desktop'}, async ({page}) => {
  const told = tableWorlds.rowsToldLine(page, held);
  const table = await openedOnTwoTrades(page, tableWorlds.menuPartInVanilla);
  await table.sortBy('volume', 'descending');
  await expect(told).toHaveText(/Ordered by: volume, descending\.$/);
  await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);

  await test.step('the reloaded frame holds the rows ordered as the address says', async () => {
    await frameDocument(tableWorlds.menuFrame(page).vanillaFrameShown).reload();

    await expect(told).toHaveText(/Ordered by: volume, descending\.$/);
    await expect.soft(tableWorlds.rowsToldLine(page, handed)).toHaveText(`${handed} ${byVolumeDescending}.`);
  });

  await test.step('the page tells a sort made in the reloaded frame', async () => {
    await table.sortBy('volume', 'ascending');

    await expect(told).toHaveText(/Ordered by: volume, ascending\.$/);
  });

  await test.step('a row moved by its grip ends the sort, and a reload finds the rows as they were showing', async () => {
    await table.sortBy('volume', 'descending');
    await expect(told).toHaveText(/Ordered by: volume, descending\.$/);
    await table.moveRowByKey(1, 'ArrowDown');
    await expect(page).not.toHaveURL(/[?&]demos-ordered=/);

    await page.reload();

    await expect(told).toHaveText(/Ordered by: no measure\.$/);
    await expect.soft(tableWorlds.rowsToldLine(page, handed))
      .toHaveText(`${handed} session, this hour, this minute, last 5 minutes, last 15 minutes.`);
  });
});

test.describe('the part Order the rows by a measure in the vanilla world, past the part Move a row', {tag: '@desktop'}, () => {
  test('keeps the ordering when a row on Move a row is lifted and put down without moving', async ({page}) => {
    const ordered = await openedOnTwoTrades(page, tableWorlds.menuPartInVanilla);
    await ordered.sortBy('volume', 'descending');
    await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);
    await partFoot(page).link('Previous: 7. Move a row').click();
    await expect(partsPanel(page).headingTitled('Move a row')).toBeVisible();
    const moving = dragSortTable(page, tableWorlds.rowPartInVanilla.holder(page));
    const hold = await moving.holdRow(1);
    await hold.drop();

    await partFoot(page).link('Next: 8. Order the rows by a measure').click();

    await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);
    await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);
  });
});

test.describe('the part Order the rows by a measure in the react world, past the part Move a row', {tag: '@desktop'}, () => {
  test('orders the rows by the address again after a row on Move a row is carried away and home', async ({page}) => {
    const ordered = await openedOnTwoTrades(page, tableWorlds.menuPartInReact);
    await ordered.sortBy('volume', 'descending');
    await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);
    await partFoot(page).link('Previous: 7. Move a row').click();
    await expect(partsPanel(page).headingTitled('Move a row')).toBeVisible();
    const moving = dragSortTable(page, tableWorlds.rowPartInReact.holder(page));
    const hold = await moving.holdRow(1);
    await hold.carryTo(moving.row(/^last 15 minutes/));
    await hold.carryHome();
    await hold.drop();

    await partFoot(page).link('Next: 8. Order the rows by a measure').click();

    await expect(page).toHaveURL(/[?&]demos-ordered=volume,descending(&|$)/);
    await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);
  });
});
