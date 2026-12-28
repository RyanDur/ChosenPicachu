import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {arrivalPatience, tableWorlds} from './__test_support';

for (const stage of tableWorlds.stages) {
  test.describe(`a reader on an upright phone, in ${stage.name}`, {tag: '@iPhone'}, () => {
    test('narrows buys to a stop, from either of its edges, and buys\' sort control still opens its menu', async ({page}) => {
      const table = await tableWorlds.opened(page, stage, {patience: arrivalPatience});
      await table.dragEdge('buys', {by: -400, moves: 20});
      await expect(table.resizeHandle('buys')).toHaveAccessibleName(/, \d+%$/);
      const stopped = await table.announcedShare('buys');

      await table.dragEdge('buys', {by: -400, moves: 20});

      await expect.poll(() => table.announcedShare('buys')).toBe(stopped);
      await table.dragEdge('trades', {by: 400, moves: 20});
      await expect.poll(() => table.announcedShare('buys')).toBe(stopped);
      await table.sortToggle('buys').tap();
      await expect(table.sortMenu('buys')).toBeVisible();
    });

    test('gives vwap the share change gives up, from a mouse dragged where the two meet, and opens no menu', async ({page}) => {
      const table = await tableWorlds.opened(page, stage, {patience: arrivalPatience});
      await table.dragFromWhereHeadersMeet('vwap', 20);
      const [vwap, change] = [await table.announcedShare('vwap'), await table.announcedShare('change')];

      await table.dragFromWhereHeadersMeet('vwap', 20);

      await expect.poll(() => table.announcedShare('vwap')).toBeGreaterThan(vwap);
      expect(await table.announcedShare('change')).toBeLessThan(change);
      await expect(table.sortMenu('change')).toBeHidden();
    });
  });
}
