import {BrowserContext, expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {dragSortTable, pillSwitch, Stage, tableWorlds} from './__test_support';
import {partsPanel} from './__test_support/partsPanel';

const narrowVwap = 'demos-shares=lookback:30.4,trades:10.1,buys:10.1,sells:10.1,volume:13,vwap:8,change:18.3';
const vwapAboveItsFloor = 'demos-shares=lookback:20,trades:13,buys:12,sells:12,volume:14,vwap:13,change:16';

const lookbackBelowItsGrip = 'demos-shares=lookback:5,trades:33.8,buys:11,sells:10,volume:13,vwap:12.2,change:15';

const widenedByAnArrow = async (page: Page, stage: Stage) => {
  const table = await tableWorlds.opened(page, stage);
  await table.focusHandle('vwap');
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/demos-shares=/);
  return table;
};

const vwapFloorByKeys = async (context: BrowserContext, stage: Stage): Promise<number> => {
  const keyed = await tableWorlds.opened(await context.newPage(), stage);
  await keyed.narrowByKeys('vwap', 40);
  const floor = await keyed.announcedShare('vwap');
  await keyed.narrowByKeys('vwap', 1);
  await expect(keyed.resizeHandle('vwap')).toHaveAccessibleName(`resize vwap, ${floor}%`);
  return floor;
};

test.describe('the part Widen a column in react, its parts hidden', {tag: '@desktop'}, () => {
  test('keeps a resize under a whole percent when the parts are hidden', async ({page}) => {
    const table = await tableWorlds.opened(page, tableWorlds.resizePartInReact);
    const held = tableWorlds.widenedToldLine(page, 'The shares the table holds:');
    await table.dragEdge('vwap', {by: 3, moves: 2});
    await expect(held).toHaveText(/^The shares the table holds: lookback /);
    const resized = await held.textContent();

    await partsPanel(page).hideTheParts();

    await expect(held).toHaveText(String(resized));
  });
});

test.describe('a desk link opened on a phone, with the table then drawn by a press on React', {tag: '@iPhone'}, () => {
  test('moves a row by the far side of its grip', async ({page}) => {
    await tableWorlds.opened(page, {...tableWorlds.resizePartInVanilla, at: `${tableWorlds.resizePartInVanilla.at}&${lookbackBelowItsGrip}`});
    await pillSwitch(page, 'world').choose('React');
    const table = dragSortTable(page, tableWorlds.resizePartInReact.holder(page));
    await expect(table.resizeHandle('lookback')).toHaveAccessibleName(/^resize lookback, \d+%$/);

    await table.dragRowPastByTheGripsFarSide(1, /^last 5 minutes/);

    await expect.poll(table.rowOrder).toEqual(['last 5 minutes', 'this minute', 'last 15 minutes', 'this hour', 'session']);
  });
});

for (const stage of tableWorlds.stages) {
  test.describe(`the part Widen a column keeps the reader’s widths in the address, in ${stage.name}`, {tag: '@desktop'}, () => {
    test('still widens a column by its arrow once Back has taken the first resize away', async ({page}) => {
      const table = await widenedByAnArrow(page, stage);
      await page.goBack();
      await expect(table.resizeHandle('vwap')).toHaveAccessibleName('resize vwap');

      await page.keyboard.press('ArrowRight');

      await expect(page).toHaveURL(/[?&]demos-shares=[^&]*vwap:/);
    });
  });
}

test.describe('the part Widen a column keeps the reader’s widths in the address, in vanilla', {tag: '@desktop'}, () => {
  test('takes a resize back in one Back', async ({page}) => {
    const table = await tableWorlds.opened(page, {...tableWorlds.resizePartInVanilla, at: `${tableWorlds.resizePartInVanilla.at}&${vwapAboveItsFloor}`});
    await expect(table.resizeHandle('vwap')).toHaveAccessibleName('resize vwap, 13%');
    await table.focusHandle('vwap');
    await page.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(/vwap:15,/);

    await page.goBack();

    await expect(table.resizeHandle('vwap')).toHaveAccessibleName('resize vwap, 13%');
  });
});

for (const stage of tableWorlds.stages) {
  test.describe(`a desk link opened on a phone, in ${stage.name}`, {tag: '@iPhone'}, () => {
    test('raises vwap’s share to the floor the keyboard stops at', async ({page, context}) => {
      const floor = await vwapFloorByKeys(context, stage);

      const table = await tableWorlds.opened(page, {...stage, at: `${stage.at}&${narrowVwap}`});

      await expect(table.resizeHandle('vwap')).toHaveAccessibleName(`resize vwap, ${floor}%`);
    });
  });
}
