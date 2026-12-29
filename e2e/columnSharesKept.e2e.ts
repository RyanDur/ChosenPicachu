import {BrowserContext, expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {dragSortTable, pillSwitch, scrolling, Stage, tableWorlds} from './__test_support';
import {partsPanel} from './__test_support/partsPanel';

const narrowVwap = 'demos-shares=lookback:30.4,trades:10.1,buys:10.1,sells:10.1,volume:13,vwap:8,change:18.3';
const lookbackBelowItsGrip = 'demos-shares=lookback:5,trades:33.8,buys:11,sells:10,volume:13,vwap:12.2,change:15';

const vwapFloorByKeys = async (context: BrowserContext, stage: Stage): Promise<number> => {
  const page = await context.newPage();
  const keyed = await tableWorlds.opened(page, stage);
  await keyed.focusHandle('vwap');
  const before = await keyed.announcedShare('vwap');
  await keyed.narrowByKeys('vwap', 40);
  await expect.poll(() => keyed.announcedShare('vwap')).toBeLessThan(before);
  await scrolling.comesToRest(page, () => keyed.announcedShare('vwap'));
  const floor = await keyed.announcedShare('vwap');
  await keyed.narrowByKeys('vwap', 1);
  await expect(keyed.resizeHandle('vwap')).toHaveAccessibleName(`resize vwap, ${floor}%`);
  return floor;
};

test.describe('the part Widen a column in react, its parts hidden', {tag: '@desktop'}, () => {
  test('keeps a resize under a whole percent when the parts are hidden', async ({page}) => {
    const table = await tableWorlds.opened(page, tableWorlds.resizePartInReact);
    const held = tableWorlds.widenedToldLine(page, 'The shares the table holds:');
    await table.focusHandle('vwap');
    await expect(held).toHaveText(tableWorlds.everyShareAddingUp);
    const before = await held.textContent();
    await table.dragEdge('vwap', {by: 3, moves: 2});
    await expect(held).not.toHaveText(String(before));
    await scrolling.comesToRest(page, () => held.textContent());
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
  test.describe(`a desk link opened on a phone, in ${stage.name}`, {tag: '@iPhone'}, () => {
    test('raises vwap’s share to the floor the keyboard stops at', async ({page, context}) => {
      const floor = await vwapFloorByKeys(context, stage);

      const table = await tableWorlds.opened(page, {...stage, at: `${stage.at}&${narrowVwap}`});

      await expect(table.resizeHandle('vwap')).toHaveAccessibleName(`resize vwap, ${floor}%`);
    });
  });
}
