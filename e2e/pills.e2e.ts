import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {untappablePills} from './__test_support';

test.describe('a finger that lands just off a pill\'s middle', {tag: '@iPhone'}, () => {
  test('every chart pill in the first chart part’s bar is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/charts/?demos-parts=hidden');

    expect(await untappablePills(page, 'The chart this tutorial builds')).toEqual([]);
  });

  test('every chart pill in the first chart part’s panel is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/charts/');

    expect(await untappablePills(page, 'The chart this tutorial builds')).toEqual([]);
  });

  test('every card A wears pill on what else forms a stacking context is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/z-index/what-else-forms-a-stacking-context/');

    expect(await untappablePills(page, 'Card A wears')).toEqual([]);
  });
});
