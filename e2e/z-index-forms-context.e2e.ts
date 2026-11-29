import {expect} from '@playwright/test';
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

test('card A wearing nothing leaves its list drawn over card B, and the drawing says card A forms no stacking context', async ({page}) => {
  const exhibit = whatCardAWears(page);

  await page.goto(address);

  await expect.poll(exhibit.onTopWhereTheListMeetsCardB).toBe('the list');
  await expect(exhibit.cardA).toHaveText(/^Card A · no context/);
  await expect(exhibit.verdict).toHaveText('The list opens over card B. Card A forms no stacking context.');
});

test('card A given opacity: 0.9 drops its list under card B, and the drawing says card A now forms a stacking context', async ({page}) => {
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

  for (const worn of formsAContext) {
    await exhibit.wears(worn);
    await expect.poll(exhibit.onTopWhereTheListMeetsCardB, {message: `${worn}: card B on top of the list`}).toBe('card B');
  }
});

test('each thing card A can wear says where we meet it', async ({page}) => {
  const exhibit = whatCardAWears(page);
  const whereWeMeetIt: [Worn, string][] = [
    ['nothing', 'A plain card in a list or a grid.'],
    ['z-index: 1', 'A card raised over its neighbors on hover, or a sticky header given a number.'],
    ['opacity: 0.9', 'A card that fades in, a dimmed or disabled card, or a hover that lightens it.'],
    ['transform: rotate(-1deg)', 'A card that slides or scales in, lifts on hover, or is centered with translate.'],
    ['isolation: isolate', 'A component whose z-indexes we want kept to itself.']
  ];
  await page.goto(address);

  for (const [worn, where] of whereWeMeetIt) {
    await exhibit.wears(worn);
    await expect.soft(exhibit.whereWeMeetIt, `${worn}: where we meet it`).toHaveText(where);
  }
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
