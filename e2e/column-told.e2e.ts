import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {boxOf, tableWorlds, type Stage} from './__test_support';

const columnPart: Stage = {
  name: 'vanilla',
  at: '/ChosenPicachu/demos/tables/column/?demos-world=vanilla',
  holder: page => tableWorlds.card(page).vanillaFrame
};

const columns = ['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change'];

const toldLine = (page: Page, label: string) =>
  page.getByRole('region', {name: 'A column the trader can move'}).getByRole('paragraph').filter({hasText: label});

test.describe('the part Move a column in the vanilla world', {tag: '@desktop'}, () => {
  test('tells the arrangement the frame’s store holds before any press', async ({page}) => {
    await tableWorlds.opened(page, columnPart);

    await expect(toldLine(page, 'The arrangement the store holds:')).toHaveText(
      'The arrangement the store holds: lookback, trades, buys, sells, volume, vwap, change');
  });

  test('tells what the frame’s table measured at the grab, in whole pixels', async ({page}) => {
    const table = await tableWorlds.opened(page, columnPart);
    const frame = await boxOf(page.getByTitle('the living table, in vanilla'));
    const shown = await boxOf(tableWorlds.card(page).vanillaTable);
    const widths = await Promise.all(columns.map(async name =>
      Math.round((await boxOf(table.columnHeader(name))).width)));

    await table.holdColumn('trades');

    await expect(toldLine(page, 'Measured at the grab:')).toHaveText(
      `Measured at the grab: the table starts ${Math.round(shown.x - frame.x)}px from the left, and its columns are ${widths.join(', ')}px wide. Nothing has been measured since.`);
  });

  test('tells the arrangement the store holds and the move report once a header is carried past its neighbor', async ({page}) => {
    const table = await tableWorlds.opened(page, columnPart);
    const hold = await table.holdColumn('trades');

    await hold.carryTo(table.columnHeader('buys'));
    await hold.drop();

    await expect(toldLine(page, 'The arrangement the store holds:')).toHaveText(
      'The arrangement the store holds: lookback, buys, trades, sells, volume, vwap, change');
    await expect(toldLine(page, 'The move report, which a screen reader announces:')).toHaveText(
      'The move report, which a screen reader announces: trades moved to column 3 of 7');
  });
});
