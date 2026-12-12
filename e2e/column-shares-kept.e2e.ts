import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {tableWorlds} from './__test_support';

const narrowVwap = 'demos-shares=lookback:30.4,trades:10.1,buys:10.1,sells:10.1,volume:13,vwap:8,change:18.3';

for (const stage of tableWorlds.stages) {
  const linked = {...stage, at: `${stage.at}&${narrowVwap}`};

  test.describe(`the part Widen a column keeps the reader’s widths in the address, in ${stage.name}`, {tag: '@desktop'}, () => {
    test('opens a copied link with the shares it holds', async ({page}) => {
      const table = await tableWorlds.opened(page, linked);

      await expect(table.resizeHandle('vwap')).toHaveAccessibleName('resize vwap, 8%');
      await expect(table.resizeHandle('change')).toHaveAccessibleName('resize change, 18%');
    });

    test('writes a resize into the address once the arrow lifts', async ({page}) => {
      const table = await tableWorlds.opened(page, linked);
      await expect(table.resizeHandle('vwap')).toHaveAccessibleName('resize vwap, 8%');
      await table.focusHandle('vwap');

      await page.keyboard.press('ArrowRight');

      await expect(page).toHaveURL(
        /[?&]demos-shares=lookback:30\.4,trades:10\.1,buys:10\.1,sells:10\.1,volume:13,vwap:10,change:16\.3(&|$)/);
    });

    test('takes a resize back in one Back', async ({page}) => {
      const table = await tableWorlds.opened(page, linked);
      await expect(table.resizeHandle('vwap')).toHaveAccessibleName('resize vwap, 8%');
      await table.focusHandle('vwap');
      await page.keyboard.press('ArrowRight');
      await expect(page).toHaveURL(/vwap:10,/);

      await page.goBack();

      await expect(table.resizeHandle('vwap')).toHaveAccessibleName('resize vwap, 8%');
    });
  });

  test.describe(`a desk link opened on a phone, in ${stage.name}`, {tag: '@iPhone'}, () => {
    test('raises vwap’s share to the room its header’s controls take', async ({page}) => {
      const table = await tableWorlds.opened(page, linked);

      await expect(table.resizeHandle('vwap')).toHaveAccessibleName(/^resize vwap, (9|[1-9]\d)%$/);
    });
  });
}
