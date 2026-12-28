import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {tableWorlds} from './__test_support';

const [, vanilla] = tableWorlds.stages;

test('the first and last columns hold their posts, in vanilla', async ({page}) => {
  const trades = await tableWorlds.opened(page, vanilla);

  await trades.dragColumnPast('lookback', 'buys');
  await trades.dragColumnPast('change', 'volume');
  await expect.poll(() => trades.columnOrder()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);

  await trades.dragColumnPast('buys', 'lookback');
  await expect.poll(() => trades.columnOrder()).toEqual(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
});

for (const stage of tableWorlds.stages) {
  test(`a column dragged across the table selects no text, in ${stage.name}`, {tag: '@webkit'}, async ({page}) => {
    const trades = await tableWorlds.opened(page, stage);

    await trades.dragColumnPast('trades', 'vwap');
    await expect.poll(() => trades.columnOrder()).toEqual(['lookback', 'buys', 'sells', 'volume', 'vwap', 'trades', 'change']);

    expect(await trades.selectedText()).toBe('');
  });
}

test.describe('a reader on an upright phone', {tag: '@iPhone'}, () => {
  for (const stage of tableWorlds.stages) {
    // only Chromium's DevTools protocol moves a finger through a drag
    test(`a finger pressed on a column's name carries it to a new seat, in ${stage.name}`, async ({page}) => {
      const trades = await tableWorlds.opened(page, stage);

      await trades.fingerDragColumn('trades', {by: 240});

      await expect.poll(async () => (await trades.columnOrder()).indexOf('trades')).toBeGreaterThan(1);
    });
  }

  for (const stage of tableWorlds.stages) {
    test(`a column the reader scrolled the table sideways to reach lands past its neighbor, in ${stage.name}`, async ({page}) => {
      const trades = await tableWorlds.opened(page, stage);
      const hold = await trades.holdColumn('volume');

      await hold.carryTo(trades.columnHeader('vwap'));
      await hold.drop();

      await expect.poll(() => trades.columnOrder()).toEqual(['lookback', 'trades', 'buys', 'sells', 'vwap', 'volume', 'change']);
    });
  }
});
