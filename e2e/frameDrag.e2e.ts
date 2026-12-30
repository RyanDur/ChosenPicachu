import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {arrivalPatience, columnHeaders, paintWait, tableWorlds} from './__test_support';

test('the first and last columns hold their posts, in vanilla', async ({page}) => {
  const trades = await tableWorlds.opened(page, tableWorlds.resizePartInVanilla);

  await trades.dragColumnPast('lookback', 'buys');
  await trades.dragColumnPast('change', 'volume');
  await expect.poll(trades.columnOrder).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);

  await trades.dragColumnPast('buys', 'lookback');
  await expect.poll(trades.columnOrder).toEqual(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
});

const dealtOrder = ['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change'];
const tradesPastBuys = ['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change'];

for (const stage of tableWorlds.stages) {
  test(`in ${stage.name}, a column moved by key while the mouse holds its handle still resizes by key, resizes nothing as the mouse passes, and can be dragged with no text selected`, {tag: ['@desktop', '@webkit']}, async ({page}) => {
    const table = await tableWorlds.opened(page, stage, {patience: arrivalPatience});
    const movedWhileItsHandleIsHeld = async (key: string, order: readonly string[]): Promise<void> => {
      const hold = await table.holdHandle('trades');
      await table.columnHeader('trades').focus();
      await page.keyboard.press(key);
      await columnHeaders.inOrder(stage.holder(page), order);
      await hold.letGo();
    };

    await test.step('an arrow on the handle draws its column wider and its neighbor narrower, and the address keeps it', async () => {
      await movedWhileItsHandleIsHeld('ArrowRight', tradesPastBuys);

      await table.focusHandle('trades');
      const {width, neighborWidth} = await table.drawnWidths('trades', 'sells');
      await page.keyboard.press('ArrowRight');

      await expect(page).toHaveURL(/demos-shares=/);
      await expect.poll(() => table.drawnWidth('trades')).toBeGreaterThan(width);
      await expect.poll(() => table.drawnWidth('sells')).toBeLessThan(neighborWidth);
    });

    await test.step('the mouse passes over the handle, and its column stays as wide as it was', async () => {
      await movedWhileItsHandleIsHeld('ArrowLeft', dealtOrder);
      const before = await table.announcedShare('trades');

      await table.hoverAcrossHandle('trades', 60);
      await paintWait.twoFrames(page);

      await expect(table.resizeHandle('trades')).toHaveAccessibleName(`resize trades, ${before}%`);
    });

    await test.step('a drag across the table selects no text', async () => {
      await table.dragColumnPast('buys', 'vwap');
      await expect.poll(table.columnOrder).toEqual(['lookback', 'trades', 'sells', 'volume', 'vwap', 'buys', 'change']);

      expect(await table.selectedText()).toBe('');
    });
  });
}
