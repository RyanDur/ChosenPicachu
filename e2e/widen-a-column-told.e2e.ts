import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {tableWorlds} from './__test_support';

test.describe('the part Widen a column in the vanilla world', {tag: '@desktop'}, () => {
  test('measures nothing while the frame’s row is held by its grip', async ({page}) => {
    const table = await tableWorlds.opened(page, tableWorlds.resizePartInVanilla);

    await table.holdRow(1);

    await expect(tableWorlds.widenedToldLine(page, 'Measured at the grab:')).toHaveText('nothing yet. Press a header.');
  });

  test('tells what the frame’s table measured while a header is held', async ({page}) => {
    const table = await tableWorlds.opened(page, tableWorlds.resizePartInVanilla);

    await table.holdColumn('trades');

    await expect(tableWorlds.widenedToldLine(page, 'Measured at the grab:')).toHaveText(/^the table starts /);
  });
});
