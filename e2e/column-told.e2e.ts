import {expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {boxOf, pillSwitch, tableWorlds} from './__test_support';
import type {Stage} from './__test_support/table-worlds';

const columns = ['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change'];

test.describe('the part Move a column in the vanilla world', {tag: '@desktop'}, () => {
  test('tells the arrangement the frame’s store holds before any press', async ({page}) => {
    await tableWorlds.opened(page, tableWorlds.columnPart);

    await expect(tableWorlds.toldLine(page, 'The arrangement the store holds:')).toHaveText(
      'lookback, trades, buys, sells, volume, vwap, change');
  });

  test('tells what the frame’s table measured at the grab, in whole pixels', async ({page}) => {
    const table = await tableWorlds.opened(page, tableWorlds.columnPart);
    const frameStart = await boxOf(tableWorlds.columnFrame(page).vanillaFrame.getByRole('region', {name: 'live aggregations'}));
    const shown = await boxOf(tableWorlds.columnFrame(page).vanillaTable);
    const widths = await Promise.all(columns.map(async name =>
      Math.round((await boxOf(table.columnHeader(name))).width)));

    await table.holdColumn('trades');

    await expect(tableWorlds.toldLine(page, 'Measured at the grab:')).toHaveText(
      `the table starts ${Math.round(shown.x - frameStart.x)}px from the left, and its columns are ${widths.join(', ')}px wide. Nothing has been measured since.`);
  });

  test('tells the arrangement the store holds and the move report once a header is carried past its neighbor', async ({page}) => {
    const table = await tableWorlds.opened(page, tableWorlds.columnPart);
    const hold = await table.holdColumn('trades');

    await hold.carryTo(table.columnHeader('buys'));
    await hold.drop();

    await expect(tableWorlds.toldLine(page, 'The arrangement the store holds:')).toHaveText(
      'lookback, buys, trades, sells, volume, vwap, change');
    await expect(tableWorlds.toldLine(page, 'The move report, which a screen reader announces:')).toHaveText(
      'trades moved to column 3 of 7');
  });

  test('tells the order the reader left in the React world once the frame stands', async ({page}) => {
    const reactTable = await tableWorlds.opened(page, tableWorlds.columnPartInReact);
    const hold = await reactTable.holdColumn('trades');
    await hold.carryTo(reactTable.columnHeader('buys'));
    await hold.drop();

    await pillSwitch(page, 'world').choose('Vanilla');

    await expect(tableWorlds.columnFrame(page).vanillaTable).toBeVisible();
    await expect(tableWorlds.toldLine(page, 'The arrangement the store holds:')).toHaveText(
      'lookback, buys, trades, sells, volume, vwap, change');
  });

  test('tells the order the reader left in the vanilla world once the React table stands', async ({page}) => {
    const vanillaTable = await tableWorlds.opened(page, tableWorlds.columnPart);
    const hold = await vanillaTable.holdColumn('trades');
    await hold.carryTo(vanillaTable.columnHeader('buys'));
    await hold.drop();
    await expect(page).toHaveURL(/[?&]demos-columns=buys,trades,sells,volume,vwap(&|$)/);

    await pillSwitch(page, 'world').choose('React');

    await expect(page.getByRole('region', {name: 'live aggregations'}).getByRole('table')).toBeVisible();
    await expect(tableWorlds.toldLine(page, 'The arrangement the store holds:')).toHaveText(
      'lookback, buys, trades, sells, volume, vwap, change');
  });
});

test.describe('the part Move a column in both worlds', {tag: '@desktop'}, () => {
  const startsAt = async (page: Page, stage: Stage): Promise<string> => {
    const table = await tableWorlds.opened(page, stage);
    await table.holdColumn('trades');
    const said = tableWorlds.toldLine(page, 'Measured at the grab:');
    await expect(said).toHaveText(/^the table starts \d+px from the left/);
    return (await said.textContent())?.match(/starts (\d+)px/)?.[1] ?? '';
  };

  test('tells the same distance from the left at the same grab', async ({page}) => {
    const inReact = await startsAt(page, tableWorlds.columnPartInReact);

    const inVanilla = await startsAt(page, tableWorlds.columnPart);

    expect(inVanilla).toBe(inReact);
  });
});
