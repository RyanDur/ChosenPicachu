import {expect, Locator} from '@playwright/test';
import {test} from './__test_support/journey';
import {tableWorlds} from './__test_support';

const asDealt = ['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change'];
const untraded = ['lookback', 'trades', 'buys', 'sells', 'volume'];

const everyShareAddingUp = new RegExp(
  `^${asDealt.map(name => `${name} \\d+(\\.\\d{1,2})?%`).join(', ')}\\. They add up to 100%\\.$`);

const sharesIn = async (line: Locator): Promise<Readonly<Record<string, number>>> =>
  Object.fromEntries(String(await line.textContent()).replace(/\. They add up to \d+%\.$/, '').split(', ')
    .map(namedShare => namedShare.split(' '))
    .map(([name, share]) => [name, Number.parseFloat(share)]));

for (const stage of tableWorlds.stages) {
  test.describe(`the shares the table holds, in ${stage.name}`, {tag: '@desktop'}, () => {
    test('are the style sheet’s until a handle is touched', async ({page}) => {
      await tableWorlds.opened(page, stage);

      await expect(tableWorlds.widenedToldLine(page, 'The shares the table holds:'))
        .toHaveText('none yet. The widths are the style sheet’s until a handle is focused or pressed.');
    });

    test('are every column’s once a handle is focused, adding up to 100%', async ({page}) => {
      const table = await tableWorlds.opened(page, stage);

      await table.focusHandle('vwap');

      await expect(tableWorlds.widenedToldLine(page, 'The shares the table holds:')).toHaveText(everyShareAddingUp);
    });

    test('trade two points between a column and its neighbor on an arrow, and the rest stay', async ({page}) => {
      const table = await tableWorlds.opened(page, stage);
      const shares = tableWorlds.widenedToldLine(page, 'The shares the table holds:');
      await table.focusHandle('vwap');
      await expect(shares).toHaveText(everyShareAddingUp);
      const before = await sharesIn(shares);

      await page.keyboard.press('ArrowRight');

      await expect.poll(async () => (await sharesIn(shares)).vwap).toBeCloseTo(before.vwap + 2, 1);
      const after = await sharesIn(shares);
      expect(after.change).toBeCloseTo(before.change - 2, 1);
      expect(untraded.map(name => after[name])).toEqual(untraded.map(name => before[name]));
    });
  });
}
