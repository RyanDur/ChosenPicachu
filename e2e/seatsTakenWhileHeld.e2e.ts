import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {type Stage, tableWorlds} from './__test_support';

const aHeldColumnTakesEachSeatItCrosses = async (page: Page, stage: Stage): Promise<void> => {
  const trades = await tableWorlds.opened(page, stage);

  const hold = await trades.holdColumn('trades');
  await hold.carryTo(trades.columnHeader('vwap'));

  await expect.poll(() => trades.columnOrder()).toEqual(['lookback', 'buys', 'sells', 'volume', 'vwap', 'trades', 'change']);
  await hold.drop();
};

for (const stage of tableWorlds.stagesWith('demos-pace=lazy&demos-origin=keep&demos-motion=static')) {
  test(`a link saved with the dials the table no longer has still moves a held column through each seat it crosses, in ${stage.name}`,
    ({page}) => aHeldColumnTakesEachSeatItCrosses(page, stage));
}

for (const stage of tableWorlds.stages) {
  test.describe(`the table, in ${stage.name}`, () => {
    test('a held column takes each seat it crosses before it is dropped', ({page}) => aHeldColumnTakesEachSeatItCrosses(page, stage));

    test('a column whose button is let go outside the page lands where it was carried', async ({page, browserName}) => {
      test.skip(browserName !== 'chromium', 'only Chromium\'s DevTools protocol moves a pointer whose button was let go elsewhere');
      const trades = await tableWorlds.opened(page, stage);
      await trades.listenToTheMoveReport();
      const hold = await trades.holdColumn('trades');
      await hold.carryTo(trades.columnHeader('vwap'));

      await hold.letGoOutsideThePage();

      await expect.poll(() => trades.whatTheMoveReportSaid()).toEqual(['trades moved to column 6 of 7']);
      expect(await trades.columnOrder()).toEqual(['lookback', 'buys', 'sells', 'volume', 'vwap', 'trades', 'change']);
    });

    test('a held row takes each seat it crosses before it is dropped', async ({page}) => {
      const trades = await tableWorlds.opened(page, stage);

      const hold = await trades.holdRow(1);
      await hold.carryTo(trades.row(/last 15 minutes/));

      await expect.poll(() => trades.rowOrder()).toEqual(['last 5 minutes', 'last 15 minutes', 'this minute', 'this hour', 'session']);
      await hold.drop();
    });
  });
}
