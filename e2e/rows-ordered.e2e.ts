import {expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {frameOf, market, tableWorlds} from './__test_support';
import type {Stage} from './__test_support/table-worlds';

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
      await expect(tableWorlds.rowsToldLine(page, handed)).toHaveText(`${byVolumeDescending}.`);
    });

    test('hands the table the trader’s rows again on reset', async ({page}) => {
      const table = await openedOnTwoTrades(page, stage);
      await table.sortBy('volume', 'descending');
      await expect(tableWorlds.rowsToldLine(page, handed)).toHaveText(`${byVolumeDescending}.`);

      await table.sortBy('volume', 'reset');

      await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: no measure\.$/);
      await expect(tableWorlds.rowsToldLine(page, handed)).toHaveText(`${tradersRows}.`);
    });

    test('ends the ordering when a row moves by its grip, and keeps the other rows where they were showing', async ({page}) => {
      const table = await openedOnTwoTrades(page, stage);
      await table.sortBy('volume', 'descending');
      await expect(tableWorlds.rowsToldLine(page, handed)).toHaveText(`${byVolumeDescending}.`);

      await table.moveRowByKey(1, 'ArrowDown');

      await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: no measure\.$/);
      await expect(tableWorlds.rowsToldLine(page, handed)).toHaveText(
        'session, this hour, this minute, last 5 minutes, last 15 minutes.');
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

test.describe('the part Order the rows by a measure in the vanilla world, its frame reloaded', {tag: '@desktop'}, () => {
  test('tells the rows the reloaded frame holds, ordered by no measure', async ({page}) => {
    const table = await openedOnTwoTrades(page, tableWorlds.menuPartInVanilla);
    await table.sortBy('volume', 'descending');
    await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);

    await frameOf(tableWorlds.card(page).vanillaFrameShown).reload();

    await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: no measure\.$/);
    await expect(tableWorlds.rowsToldLine(page, handed)).toHaveText(`${tradersRows}.`);
  });

  test('tells a sort made in the reloaded frame', async ({page}) => {
    const table = await openedOnTwoTrades(page, tableWorlds.menuPartInVanilla);
    await table.sortBy('volume', 'descending');
    await frameOf(tableWorlds.card(page).vanillaFrameShown).reload();
    await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: no measure\.$/);

    await table.sortBy('volume', 'descending');

    await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(/Ordered by: volume, descending\.$/);
  });
});

test.describe('the part Order the rows by a measure in the vanilla world, opened on columns the address carries',
  {tag: '@desktop'}, () => {
    test('tells the columns in the address’s order before any press', async ({page}) => {
      const {at, holder} = tableWorlds.menuPartInVanilla;
      await tableWorlds.opened(page, {at: `${at}&demos-columns=buys,trades,sells,volume,vwap`, holder});

      await expect(tableWorlds.rowsToldLine(page, held)).toHaveText(
        /^columns: lookback, buys, trades, sells, volume, vwap, change\. /);
    });
  });
