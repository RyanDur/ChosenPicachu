import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {arrivalPatience, columnHeaders, dragSortTable, finger, tableWorlds} from './__test_support';

const volumePastVwap = /[?&]demos-columns=trades,buys,sells,vwap,volume(&|$)/;

const narrowedToItsGrips = async (table: ReturnType<typeof dragSortTable>): Promise<void> => {
  await table.focusHandle('lookback');
  const before = await table.announcedShare('lookback');
  await table.narrowByKeys('lookback', 40);
  await expect.poll(() => table.announcedShare('lookback')).toBeLessThan(before);
};

for (const stage of tableWorlds.stages) {
  test(`a finger on an upright phone, in ${stage.name}, lands a column it had to scroll sideways to reach, and carries another to a new seat and back`, {tag: '@iPhone'}, async ({page}) => {
    const table = await tableWorlds.opened(page, stage, {patience: arrivalPatience});

    await test.step('a column the table scrolled sideways to reach is dropped past its neighbor', async () => {
      const hold = await table.holdColumn('volume');
      await hold.carryTo(table.columnHeader('vwap'));
      await hold.drop();

      await expect.poll(table.columnOrder).toEqual(['lookback', 'trades', 'buys', 'sells', 'vwap', 'volume', 'change']);
      await expect(page).toHaveURL(volumePastVwap);
    });

    // only Chromium's DevTools protocol moves a finger through a drag
    await test.step('a finger pressed on a column’s name carries it, and Back takes it back to its seat', async () => {
      await table.fingerDragColumn('trades', {by: 240});
      await expect.poll(async () => (await table.columnOrder()).indexOf('trades')).toBeGreaterThan(1);
      await expect(page).not.toHaveURL(volumePastVwap);

      await page.goBack();
      await columnHeaders.inOrder(stage.holder(page), ['lookback', 'trades', 'buys', 'sells', 'vwap', 'volume', 'change']);
    });
  });

  test(`a reader on an upright phone, in ${stage.name}, narrows buys to a stop from either of its edges and still opens its sort menu, and widens vwap from where it meets change`, {tag: '@iPhone'}, async ({page}) => {
    const table = await tableWorlds.opened(page, stage, {patience: arrivalPatience});

    await test.step('vwap takes the share change gives up, and no menu opens', async () => {
      await table.focusHandle('vwap');
      const [vwap, change] = [await table.announcedShare('vwap'), await table.announcedShare('change')];

      await table.dragFromWhereHeadersMeet('vwap', 20);

      await expect.poll(() => table.announcedShare('vwap')).toBeGreaterThan(vwap);
      await expect.poll(() => table.announcedShare('change')).toBeLessThan(change);
      await expect(table.sortMenu('change')).toBeHidden();
    });

    await test.step('buys stops at the room its sort control needs', async () => {
      const before = await table.announcedShare('buys');
      await table.dragEdge('buys', {by: -400, moves: 20});
      await expect.poll(() => table.announcedShare('buys')).toBeLessThan(before);
      const stopped = await table.announcedShare('buys');
      await table.dragEdge('buys', {by: -400, moves: 20});
      await expect.poll(() => table.announcedShare('buys')).toBe(stopped);
      await table.dragEdge('trades', {by: 400, moves: 20});
      await expect.poll(() => table.announcedShare('buys')).toBe(stopped);

      await table.sortToggle('buys').tap();

      await expect(table.sortMenu('buys')).toBeVisible();
    });
  });

  test(`a finger, in ${stage.name}, moves a row by the far side of its grip while the column of grips is as narrow as it goes`, {tag: '@iPhone'}, async ({page}) => {
    const table = await tableWorlds.opened(page, stage, {patience: arrivalPatience});
    await narrowedToItsGrips(table);

    await table.dragRowPastByTheGripsFarSide(1, /^last 5 minutes/);

    await expect.poll(table.rowOrder).toEqual(['last 5 minutes', 'this minute', 'last 15 minutes', 'this hour', 'session']);
  });
}

test('a finger, in react, moves a row by the far side of its grip once the phone is turned sideways and the column narrowed', {tag: '@iPhone'}, async ({page}) => {
  const table = await tableWorlds.opened(page, tableWorlds.resizePartInReact, {patience: arrivalPatience});
  await page.setViewportSize({width: 844, height: 390});
  await narrowedToItsGrips(table);

  await table.dragRowPastByTheGripsFarSide(1, /^last 5 minutes/);

  await expect.poll(table.rowOrder).toEqual(['last 5 minutes', 'this minute', 'last 15 minutes', 'this hour', 'session']);
});

test('in react on an upright phone, a press just off a column’s edge widens it, and a new finger resizes another column after a move took the header the first one held', {tag: '@iPhone'}, async ({page}) => {
  const table = await tableWorlds.opened(page, tableWorlds.resizePartInReact, {patience: arrivalPatience});

  await test.step('a press just off the edge widens the column, and narrows its neighbor', async () => {
    await table.focusHandle('vwap');
    const before = await table.announcedShare('vwap');
    const {width, neighborWidth} = await table.drawnWidths('vwap', 'change');

    await table.pressBesideEdgeAndDrag('vwap', {besideBy: finger.missPixels, by: 60});

    await expect.poll(() => table.announcedShare('vwap')).toBeGreaterThan(before);
    await expect.poll(() => table.drawnWidth('vwap')).toBeGreaterThan(width);
    await expect.poll(() => table.drawnWidth('change')).toBeLessThan(neighborWidth);
  });

  // only Chromium's DevTools protocol gives each finger its own pointer id
  await test.step('a new finger resizes after a column move took the held header out of the page', async () => {
    const first = await table.fingerOnHandle('trades', 1);
    await table.columnHeader('trades').focus();
    await page.keyboard.press('ArrowRight');
    await columnHeaders.inOrder(tableWorlds.resizePartInReact.holder(page), ['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
    await first.lift();
    const before = await table.announcedShare('sells');

    const second = await table.fingerOnHandle('sells', 2);
    await second.carryTo(60);
    await second.lift();

    await expect.poll(() => table.announcedShare('sells')).toBeGreaterThan(before);
  });
});
