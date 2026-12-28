import {expect, Locator} from '@playwright/test';
import {test} from './__test_support/journey';
import {tableWorlds} from './__test_support';

const [, vanilla] = tableWorlds.stages;

const asDealt = ['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change'];
const untraded = ['lookback', 'trades', 'buys', 'sells', 'volume'];

type Shares = Readonly<Record<string, number>>;

const twoGainsShownApart = 0.02;

const toTenths = (points: number): number => Math.round(points * 10) / 10;

const gainOf = (name: string, before: Shares, after: Shares): number => toTenths(after[name] - before[name]);

const untradedMoved = (before: Shares, after: Shares): number =>
  toTenths(untraded.reduce((moved, name) => moved + Math.abs(after[name] - before[name]), 0));

const sharesLabel = 'The shares the table holds: ';

const everyShareAddingUp = new RegExp(
  `^${sharesLabel}${asDealt.map(name => `${name} \\d+(\\.\\d{1,2})?%`).join(', ')}\\. They add up to 100%\\.$`);

const sharesIn = async (line: Locator): Promise<Shares> =>
  Object.fromEntries(String(await line.textContent()).replace(sharesLabel, '').replace(/\. They add up to \d+%\.$/, '').split(', ')
    .map(namedShare => namedShare.split(' '))
    .map(([name, share]) => [name, Number.parseFloat(share)]));

for (const stage of tableWorlds.stages) {
  test.describe(`the shares the table holds, in ${stage.name}`, {tag: '@desktop'}, () => {
    test('are the style sheet’s until a handle is focused, and then every column’s, adding up to 100%', async ({page}) => {
      const table = await tableWorlds.opened(page, stage);
      const shares = tableWorlds.widenedToldLine(page, 'The shares the table holds:');
      await expect(table.resizeHandle('vwap')).toHaveAccessibleName('resize vwap');
      await expect(shares).toHaveText(/none yet\. The widths are the style sheet’s until a handle is focused or pressed\.$/);

      await table.focusHandle('vwap');

      await expect(shares).toHaveText(everyShareAddingUp);
    });
  });
}

test.describe('the shares the table holds, in vanilla', {tag: '@desktop'}, () => {
  test('trade width between a dragged column and its neighbor, and the rest stay', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
    const table = await tableWorlds.opened(page, tableWorlds.withStepsToGive(vanilla));
    const shares = tableWorlds.widenedToldLine(page, 'The shares the table holds:');
    await table.dragEdge('vwap', {by: 20, moves: 5});
    await expect(shares).toHaveText(everyShareAddingUp);
    const before = await sharesIn(shares);

    await table.dragEdge('vwap', {by: 40, moves: 5});

    await expect.poll(async () => gainOf('vwap', before, await sharesIn(shares))).toBeGreaterThan(0);
    await expect.poll(async () => {
      const after = await sharesIn(shares);
      return Math.abs(after.vwap - before.vwap + after.change - before.change);
    }).toBeLessThanOrEqual(twoGainsShownApart + Number.EPSILON * 10);
    await expect.poll(async () => untradedMoved(before, await sharesIn(shares))).toBe(0);
  });
});
