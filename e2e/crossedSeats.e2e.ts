import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {tableWorlds} from './__test_support';

for (const stage of tableWorlds.stages) {
  test(`in ${stage.name}, a held column or row takes each seat it crosses before it is dropped, and a column whose button is let go outside the page lands where it was carried`, async ({page}) => {
    const trades = await tableWorlds.opened(page, stage);

    await test.step('a row takes the seat it is carried to', async () => {
      const hold = await trades.holdRow(1);
      await hold.carryTo(trades.row(/last 15 minutes/));

      await expect.poll(trades.rowOrder).toEqual(['last 5 minutes', 'last 15 minutes', 'this minute', 'this hour', 'session']);
      await hold.drop();
    });

    await test.step('a column takes the seat it is carried to', async () => {
      const hold = await trades.holdColumn('trades');
      await hold.carryTo(trades.columnHeader('vwap'));

      await expect.poll(trades.columnOrder).toEqual(['lookback', 'buys', 'sells', 'volume', 'vwap', 'trades', 'change']);
      await hold.drop();
    });

    // only Chromium's DevTools protocol moves a pointer whose button was let go elsewhere
    await test.step('a column whose button is let go outside the page lands where it was carried', async () => {
      await trades.listenToTheMoveReport();
      const hold = await trades.holdColumn('buys');
      await hold.carryTo(trades.columnHeader('vwap'));

      await hold.letGoOutsideThePage();

      await expect.poll(trades.whatTheMoveReportSaid).toEqual(['buys moved to column 5 of 7']);
      expect(await trades.columnOrder()).toEqual(['lookback', 'sells', 'volume', 'vwap', 'buys', 'trades', 'change']);
    });
  });
}
