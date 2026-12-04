import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {landingList} from './__test_support';

const whereItMayLand = 'demos/drag-and-drop/where-it-may-land/';

test('a list that refuses the drop still hears the dragover, and the drag ends with no drop', async ({page}) => {
  await page.goto(`${whereItMayLand}?demos-the-items=refuse`);
  const list = landingList(page, 'The list that takes a drop');

  await (await list.holdOver('A', 'B')).letGo();

  await expect(list.eventsSent).toHaveText(/dragover on B ×\d+ → dragend, with no drop$/);
});

test('a list that accepts the drop hears the drop', async ({page}) => {
  await page.goto(whereItMayLand);
  const list = landingList(page, 'The list that takes a drop');

  await (await list.holdOver('A', 'B')).letGo();

  await expect(list.eventsSent).toHaveText(/drop on B → dragend$/);
});

test('a list that accepts the drop keeps its order after it', async ({page}) => {
  await page.goto(whereItMayLand);
  const list = landingList(page, 'The list that takes a drop');

  await (await list.holdOver('A', 'B')).letGo();

  await expect(list.eventsSent).toHaveText(/→ dragend$/);
  await expect(list.items).toHaveText(['A', 'B', 'C']);
});
