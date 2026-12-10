import {expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {landingList} from './__test_support';

const theItemLeftBehind = 'demos/drag-and-drop/the-item-left-behind/';

const tradedAsWeHoverAndLetGo = async (page: Page, address: string) => {
  await page.goto(address);
  const list = landingList(page, 'The item we lifted');
  const held = await list.holdAcross('A', 'B');
  await expect(list.items).toHaveText(['B', 'A', 'C']);
  await held.letGo();
  return list;
};

test('a list that fades the lifted item keeps the trade it made as we hover once the item is let go', async ({page}) => {
  const list = await tradedAsWeHoverAndLetGo(page, theItemLeftBehind);

  await expect(list.eventsSent).toContainText('dragend');
  await expect(list.items).toHaveText(['B', 'A', 'C']);
});

test('a list that leaves the lifted item as it is keeps the trade it made as we hover once the item is let go', async ({page}) => {
  const list = await tradedAsWeHoverAndLetGo(page, `${theItemLeftBehind}?demos-left-behind=stays`);

  await expect(list.eventsSent).toContainText('dragend');
  await expect(list.items).toHaveText(['B', 'A', 'C']);
});

test('a list that fades the lifted item keeps its order while the item is held over its own place', async ({page}) => {
  await page.goto(theItemLeftBehind);
  const list = landingList(page, 'The item we lifted');

  await list.holdOver('A', 'A');

  await expect(list.items).toHaveText(['A', 'B', 'C']);
});
