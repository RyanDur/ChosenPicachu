import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {landingList} from './__test_support';

const theOrderChanges = 'demos/drag-and-drop/the-order-changes/';

test('an ignored drop leaves the list as it was', async ({page}) => {
  await page.goto(`${theOrderChanges}?demos-the-drop=ignored`);
  const list = landingList(page, 'The drop that moves an item');

  await (await list.holdOver('A', 'C')).letGo();

  await expect(list.eventsSent).toHaveText(/→ dragend$/);
  await expect(list.items).toHaveText(['A', 'B', 'C']);
});

test('an ignored drop is still told among the events the browser sent', async ({page}) => {
  await page.goto(`${theOrderChanges}?demos-the-drop=ignored`);
  const list = landingList(page, 'The drop that moves an item');

  await (await list.holdOver('A', 'C')).letGo();

  await expect(list.eventsSent).toHaveText(/drop on C → dragend$/);
});

test('a drop that moves the item puts it where it landed', async ({page}) => {
  await page.goto(theOrderChanges);
  const list = landingList(page, 'The drop that moves an item');

  await (await list.holdOver('A', 'C')).letGo();

  await expect(list.items).toHaveText(['B', 'C', 'A']);
});

test('a drop that moves the item still hears the drag end', async ({page}) => {
  await page.goto(theOrderChanges);
  const list = landingList(page, 'The drop that moves an item');

  await (await list.holdOver('A', 'C')).letGo();

  await expect(list.eventsSent).toHaveText(/drop on C → dragend$/);
});
