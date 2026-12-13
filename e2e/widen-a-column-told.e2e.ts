import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {tableWorlds} from './__test_support';

test.describe('the part Widen a column in the vanilla world', {tag: '@desktop'}, () => {
  test('measures nothing while the frame’s row is carried by its grip', async ({page}) => {
    const table = await tableWorlds.opened(page, tableWorlds.resizePartInVanilla);
    const hold = await table.holdRow(1);

    await hold.carryTo(table.row(/^last 5 minutes/));

    await expect(tableWorlds.widenedToldLine(page, 'The arrangement the store holds:')).toContainText(
      'Rows: last 5 minutes, this minute,');
    await expect(tableWorlds.widenedToldLine(page, 'Measured at the grab:')).toHaveText('Measured at the grab: nothing yet. Press a header.');
  });

  test('tells what the frame’s table measured while a header is held', async ({page}) => {
    const table = await tableWorlds.opened(page, tableWorlds.resizePartInVanilla);

    await table.holdColumn('trades');

    await expect(tableWorlds.widenedToldLine(page, 'Measured at the grab:')).toHaveText(/^Measured at the grab: the table starts /);
  });
});
