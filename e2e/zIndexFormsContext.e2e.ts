import {expect} from '@playwright/test';
import {not} from '@ryandur/sand';
import {test} from './__test_support/journey';
import {contextTriggersExhibit, type ContextTrigger} from './__test_support';

const address = 'demos/z-index/what-else-forms-a-stacking-context/';
const formsAContext: ContextTrigger[] = ['z-index: 1', 'opacity: 0.9', 'transform: rotate(-1deg)', 'isolation: isolate'];

test('every property card A can wear drops its list under card B', async ({page}) => {
  const exhibit = contextTriggersExhibit(page);
  await page.goto(address);

  const wentWrong: string[] = [];
  for (const trigger of formsAContext) {
    await exhibit.wears(trigger);
    const chosen = await expect.poll(exhibit.chosen).toBe(trigger).then(() => true, () => false);
    const under = chosen && await expect.poll(exhibit.takesAPressWhereTheyMeet('card B')).toBe(true).then(() => true, () => false);
    if (not(chosen)) wentWrong.push(`${trigger}: not chosen`);
    else if (not(under)) wentWrong.push(`${trigger}: list over card B`);
  }

  expect(wentWrong).toEqual([]);
});

test('going back past a choice puts card A back in nothing, its list over card B', async ({page}) => {
  const exhibit = contextTriggersExhibit(page);
  await page.goto(address);
  await exhibit.wears('isolation: isolate');
  await expect.poll(exhibit.takesAPressWhereTheyMeet('card B')).toBe(true);

  await page.goBack();

  await expect.poll(exhibit.chosen).toBe('nothing');
  await expect.poll(exhibit.takesAPressWhereTheyMeet('the list')).toBe(true);
});
