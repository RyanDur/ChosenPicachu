import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {landingList, pillSwitch} from './__test_support';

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

test('a list that accepts the drop forgets the last drag when the reader switches away and back', async ({page}) => {
  await page.goto(whereItMayLand);
  const list = landingList(page, 'The list that takes a drop');
  const choice = pillSwitch(page, 'The items');
  await (await list.holdOver('A', 'C')).letGo();
  await expect(list.eventsSent).toHaveText(/drop on C → dragend$/);
  await choice.choose('refuse the drop');

  await choice.choose('accept the drop');

  await expect(list.eventsSent).toHaveText(/^Events the browser sent\s*none yet$/);
});
