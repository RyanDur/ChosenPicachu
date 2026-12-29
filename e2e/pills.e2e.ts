import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {pillsAFingerCannotChoose} from './__test_support';

test.describe('a finger that lands just off a pill\'s middle', {tag: '@iPhone'}, () => {
  test('every chart pill in the first chart part’s bar is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/charts/?demos-parts=hidden');

    expect(await pillsAFingerCannotChoose(page, 'The chart this tutorial builds')).toEqual([]);
  });

  test('every chart pill in the first chart part’s panel is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/charts/');

    expect(await pillsAFingerCannotChoose(page, 'The chart this tutorial builds')).toEqual([]);
  });

  test('every card A wears pill on what else forms a stacking context is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/z-index/what-else-forms-a-stacking-context/');

    expect(await pillsAFingerCannotChoose(page, 'Card A wears')).toEqual([]);
  });
});
