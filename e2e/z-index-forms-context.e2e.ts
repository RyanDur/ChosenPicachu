import {expect} from '@playwright/test';
import {not} from '@ryandur/sand';
import {test} from './__test_support/journey';
import {whatCardAWears, type Worn} from './__test_support';

const address = 'demos/z-index/what-else-forms-a-stacking-context/';
const formsAContext: Worn[] = ['z-index: 1', 'opacity: 0.9', 'transform: rotate(-1deg)', 'isolation: isolate'];

test('card A’s exhibit offers one pill of five things card A can wear, starting on nothing', async ({page}) => {
  const exhibit = whatCardAWears(page);

  await page.goto(address);

  await expect.poll(exhibit.choices)
    .toEqual(['nothing', 'z-index: 1', 'opacity: 0.9', 'transform: rotate(-1deg)', 'isolation: isolate']);
  await expect.poll(exhibit.chosen).toBe('nothing');
});

test('card A wearing nothing leaves its list drawn over card B, and the drawing says card A forms no stacking context', {tag: ['@iPhone', '@desktop']}, async ({page}) => {
  const exhibit = whatCardAWears(page);

  await page.goto(address);

  await expect.poll(exhibit.onTopWhereTheListMeetsCardB).toBe('the list');
  await expect(exhibit.cardA).toHaveText(/^Card A · no context/);
  await expect(exhibit.verdict).toHaveText('The list opens over card B. Card A forms no stacking context.');
});

test('card A given opacity: 0.9 drops its list under card B, and the drawing says card A now forms a stacking context', {tag: ['@iPhone', '@desktop']}, async ({page}) => {
  const exhibit = whatCardAWears(page);
  await page.goto(address);

  await exhibit.wears('opacity: 0.9');

  await expect.poll(exhibit.onTopWhereTheListMeetsCardB).toBe('card B');
  await expect(exhibit.cardA).toHaveText(/^Card A · a context/);
  await expect(exhibit.verdict).toHaveText('The list drops under card B. Card A now forms a stacking context.');
});

test('every property card A can wear drops its list under card B', async ({page}) => {
  const exhibit = whatCardAWears(page);
  await page.goto(address);

  const wentWrong: string[] = [];
  for (const worn of formsAContext) {
    await exhibit.wears(worn);
    const chosen = await expect.poll(exhibit.chosen).toBe(worn).then(() => true, () => false);
    const under = chosen && await expect.poll(exhibit.onTopWhereTheListMeetsCardB).toBe('card B').then(() => true, () => false);
    if (not(chosen)) wentWrong.push(`${worn}: not chosen`);
    else if (not(under)) wentWrong.push(`${worn}: list over card B`);
  }

  expect(wentWrong).toEqual([]);
});

test('the rule card A wears is the one marked in the CSS', async ({page}) => {
  const exhibit = whatCardAWears(page);
  await page.goto(address);

  await exhibit.wears('transform: rotate(-1deg)');

  await expect.poll(exhibit.markedRules).toEqual(['.a { transform: rotate(-1deg); }']);
});

test('a copied address opens card A wearing what it names, its list under card B', async ({page}) => {
  const exhibit = whatCardAWears(page);

  await page.goto(`${address}?wears=transform`);

  await expect.poll(exhibit.chosen).toBe('transform: rotate(-1deg)');
  await expect.poll(exhibit.onTopWhereTheListMeetsCardB).toBe('card B');
});

test('going back past a choice puts card A back in nothing, its list over card B', async ({page}) => {
  const exhibit = whatCardAWears(page);
  await page.goto(address);
  await exhibit.wears('isolation: isolate');
  await expect.poll(exhibit.onTopWhereTheListMeetsCardB).toBe('card B');

  await page.goBack();

  await expect.poll(exhibit.chosen).toBe('nothing');
  await expect.poll(exhibit.onTopWhereTheListMeetsCardB).toBe('the list');
});
