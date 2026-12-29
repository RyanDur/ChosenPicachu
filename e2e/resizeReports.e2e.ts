import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {scrolling, tableWorlds} from './__test_support';

const asDealt = ['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change'];

for (const stage of tableWorlds.stages) {
  test(`a mouse in ${stage.name} resizes columns: each drag says its share once, a flick doesn’t hold the next press back, a column keeps widening as its neighbor narrows, and a canceled finger stops`, {tag: '@desktop'}, async ({page}) => {
    const table = await tableWorlds.opened(page, stage);
    const shares = tableWorlds.widenedToldLine(page, 'The shares the table holds:');

    await test.step('the shares are the style sheet’s until a handle is focused, and then every column’s', async () => {
      await expect(table.resizeHandle('lookback')).toHaveAccessibleName('resize lookback');
      await expect(shares).toHaveText(/none yet\. The widths are the style sheet’s until a handle is focused or pressed\.$/);

      await table.focusHandle('lookback');

      await expect.soft(shares).toHaveText(tableWorlds.everyShareAddingUp);
    });

    await test.step('a drag says nothing on the way, and its share once when it lands, even as the focus leaves or stays on another handle', async () => {
      await table.listenToTheMoveReport();
      const before = await table.announcedShare('lookback');
      const {width} = await table.drawnWidths('lookback', 'trades');
      const hold = await table.holdHandle('lookback');
      await hold.carryTo(40);
      await expect.poll(() => table.drawnWidth('lookback')).toBeGreaterThan(width);
      await scrolling.twoFramesLater(page);
      expect(await table.whatTheMoveReportSaid()).toEqual([]);
      expect(await table.announcedShare('lookback')).toBe(before);
      await hold.letGo();
      await expect.poll(() => table.announcedShare('lookback')).toBeGreaterThan(before);
      const lookback = await table.announcedShare('lookback');
      await page.keyboard.press('Tab');

      await table.focusHandle('lookback');
      const vwapBefore = await table.announcedShare('vwap');
      const another = await table.holdHandle('vwap');
      await another.carryTo(20);
      await another.letGo();

      await expect.poll(() => table.announcedShare('vwap')).toBeGreaterThan(vwapBefore);
      const vwap = await table.announcedShare('vwap');
      await expect.poll(table.whatTheMoveReportSaid)
        .toEqual([`lookback resized to ${lookback}%`, `vwap resized to ${vwap}%`]);
    });

    await test.step('trades keeps widening as buys, beside it, keeps narrowing', async () => {
      const before = await table.announcedShare('trades');
      await table.dragEdge('trades', {by: 30, moves: 8});
      await expect.poll(() => table.announcedShare('trades')).toBeGreaterThan(before);
      const wider = await table.announcedShare('trades');
      const {width, neighborWidth} = await table.drawnWidths('trades', 'buys');

      await table.dragEdge('trades', {by: 170, moves: 20});

      await expect.poll(() => table.announcedShare('trades')).toBeGreaterThan(wider);
      await expect.poll(() => table.drawnWidth('trades')).toBeGreaterThan(width);
      await expect.poll(() => table.drawnWidth('buys')).toBeLessThan(neighborWidth);
    });

    await test.step('after a flick, the next press on the same handle starts a new resize', async () => {
      const before = await table.announcedShare('trades');
      await table.dragEdge('trades', {by: -120, moves: 1});
      await expect.poll(() => table.announcedShare('trades')).toBeLessThan(before);
      const flicked = await table.announcedShare('trades');

      await table.dragEdge('trades', {by: 40, moves: 5});

      await expect.poll(() => table.announcedShare('trades')).toBeGreaterThan(flicked);
    });

    // only Chromium's DevTools protocol cancels a finger
    await test.step('a resize whose finger is canceled stops following the pointer', async () => {
      const before = await table.announcedShare('sells');
      await table.fingerCanceledOnHandle('sells', 40);
      await expect.poll(() => table.announcedShare('sells')).toBeGreaterThan(before);
      const atCancel = await table.announcedShare('sells');

      await table.hoverAcrossHandle('sells', 60);
      await scrolling.twoFramesLater(page);

      expect.soft(await table.announcedShare('sells')).toBe(atCancel);
    });
  });

  test(`a reader in ${stage.name} presses a handle and hears nothing until a key moves it, goes Back through their resizes to the widths the page opened with, widens again by key, and narrows a column while its sort menu is open`, {tag: '@desktop'}, async ({page}) => {
    const table = await tableWorlds.opened(page, stage);
    const vwap = table.resizeHandle('vwap');

    await test.step('a handle pressed and let go, or dragged away and back, says nothing until a key moves it', async () => {
      await table.listenToTheMoveReport();
      const pressed = await table.holdHandle('vwap');
      await pressed.letGo();
      const carried = await table.holdHandle('vwap');
      await carried.carryTo(40);
      await carried.carryHome();
      await carried.letGo();
      await table.focusHandle('vwap');
      const before = await table.announcedShare('vwap');
      const {width, neighborWidth} = await table.drawnWidths('vwap', 'change');
      await page.keyboard.press('ArrowRight');

      await expect.poll(() => table.announcedShare('vwap')).toBeGreaterThan(before);
      const share = await table.announcedShare('vwap');
      await expect.poll(table.whatTheMoveReportSaid).toEqual([`vwap resized to ${share}%`]);
      await expect.poll(() => table.drawnWidth('vwap')).toBeGreaterThan(width);
      await expect.poll(() => table.drawnWidth('change')).toBeLessThan(neighborWidth);
    });

    await test.step('one Back takes the last resize, and the next takes the first', async () => {
      await expect(page).toHaveURL(/demos-shares=/);
      const first = await table.announcedShare('vwap');
      const widened = await table.drawnWidth('vwap');
      const addressed = page.url();
      await page.keyboard.press('ArrowLeft');
      await expect.poll(() => table.announcedShare('vwap')).toBeLessThan(first);
      await expect.poll(() => table.drawnWidth('vwap')).toBeLessThan(widened);
      await expect(page).not.toHaveURL(addressed);
      const narrowed = await table.drawnWidth('vwap');

      await page.goBack();
      await expect(vwap).toHaveAccessibleName(`resize vwap, ${first}%`);
      await expect.poll(() => table.drawnWidth('vwap')).toBeGreaterThan(narrowed);

      await page.goBack();
      await expect(vwap).toHaveAccessibleName('resize vwap');
      await expect.poll(() => table.drawnWidth('vwap')).toBeLessThan(widened);
    });

    await test.step('an arrow still widens it from there', async () => {
      const {width, neighborWidth} = await table.drawnWidths('vwap', 'change');

      await page.keyboard.press('ArrowRight');

      await expect(page).toHaveURL(/[?&]demos-shares=[^&]*vwap:/);
      await expect.poll(() => table.drawnWidth('vwap')).toBeGreaterThan(width);
      await expect.poll(() => table.drawnWidth('change')).toBeLessThan(neighborWidth);
    });

    await test.step('an arrow narrows a column whose sort menu is open', async () => {
      await table.sortToggle('trades').click();
      await table.focusHandle('trades');
      const before = await table.announcedShare('trades');
      const {width, neighborWidth} = await table.drawnWidths('trades', 'buys');
      await expect(table.sortMenu('trades')).toBeVisible();

      await page.keyboard.press('ArrowLeft');

      await expect.poll(() => table.announcedShare('trades')).toBeLessThan(before);
      await expect.poll(() => table.drawnWidth('trades')).toBeLessThan(width);
      await expect.poll(() => table.drawnWidth('buys')).toBeGreaterThan(neighborWidth);
    });
  });
}

test('a keyboard in vanilla resizes columns by two points a press, and says each share once, when the arrow is let go or the focus leaves', {tag: '@desktop'}, async ({page}) => {
  const table = await tableWorlds.opened(page, tableWorlds.withStepsToGive(tableWorlds.resizePartInVanilla));

  await test.step('an arrow trades two points with the neighbor either way, draws them so, and moves no column', async () => {
    await table.focusHandle('lookback');
    const lookback = await table.announcedShare('lookback');
    const neighbor = await table.announcedShare('trades');
    const {width, neighborWidth} = await table.drawnWidths('lookback', 'trades');
    await table.listenToTheMoveReport();

    await page.keyboard.press('ArrowRight');

    await expect.poll(() => table.announcedShare('lookback')).toBe(lookback + 2);
    await expect.poll(() => table.announcedShare('trades')).toBe(neighbor - 2);
    await expect.poll(() => table.drawnWidth('lookback')).toBeGreaterThan(width);
    await expect.poll(() => table.drawnWidth('trades')).toBeLessThan(neighborWidth);
    await expect.poll(table.whatTheMoveReportSaid).toEqual([`lookback resized to ${lookback + 2}%`]);

    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');

    await expect.poll(() => table.announcedShare('lookback')).toBe(lookback - 2);
    await expect.poll(() => table.announcedShare('trades')).toBe(neighbor + 2);
    expect(await table.columnOrder()).toEqual(asDealt);
  });

  await test.step('an arrow held through its repeats says the share once, when it is let go', async () => {
    await table.focusHandle('vwap');
    const vwap = await table.announcedShare('vwap');
    const {width} = await table.drawnWidths('vwap', 'change');
    await table.listenToTheMoveReport();

    await page.keyboard.down('ArrowRight');
    await page.keyboard.down('ArrowRight');
    await page.keyboard.down('ArrowRight');
    await expect.poll(() => table.drawnWidth('vwap')).toBeGreaterThan(width);
    expect(await table.whatTheMoveReportSaid()).toEqual([]);
    await page.keyboard.up('ArrowRight');

    await expect.poll(table.whatTheMoveReportSaid).toEqual([`vwap resized to ${vwap + 6}%`]);
  });

  await test.step('an arrow still held as the focus leaves says the share then', async () => {
    await table.focusHandle('lookback');
    const lookback = await table.announcedShare('lookback');
    await table.listenToTheMoveReport();

    await page.keyboard.down('ArrowRight');
    await page.keyboard.press('Tab');

    await expect.poll(table.whatTheMoveReportSaid).toEqual([`lookback resized to ${lookback + 2}%`]);
    await page.keyboard.up('ArrowRight');
  });

  await test.step('a handle whose column was moved past still trades two points a press', async () => {
    await table.moveColumnByKey('trades', 'ArrowRight');
    await expect.poll(table.columnOrder).toEqual(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
    await table.focusHandle('buys');
    const share = await table.announcedShare('buys');
    const neighbor = await table.announcedShare('trades');
    const {width, neighborWidth} = await table.drawnWidths('buys', 'trades');

    await page.keyboard.press('ArrowLeft');

    await expect.poll(() => table.announcedShare('buys')).toBe(share - 2);
    await expect.poll(() => table.announcedShare('trades')).toBe(neighbor + 2);
    await expect.poll(() => table.drawnWidth('buys')).toBeLessThan(width);
    await expect.poll(() => table.drawnWidth('trades')).toBeGreaterThan(neighborWidth);
  });
});
