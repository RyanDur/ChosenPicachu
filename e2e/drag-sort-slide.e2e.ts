import {expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {landingList} from './__test_support';

const slidingTheNeighbors = 'demos/drag-and-drop/sliding-the-neighbors/';

const tradedAsWeHover = async (page: Page, address: string) => {
  await page.goto(address);
  const list = landingList(page, 'The neighbor that slides');
  const held = await list.holdAcross('A', 'B');
  await expect(list.items).toHaveText(['B', 'A', 'C']);
  return {list, held};
};

test('a list that slides its crossed neighbor, the slide ending at once for a reader who asks for less motion, keeps the trade once the item is let go', async ({page}) => {
  const {list, held} = await tradedAsWeHover(page, slidingTheNeighbors);

  await held.letGo();

  await expect(list.eventsSent).toContainText('dragend');
  await expect(list.items).toHaveText(['B', 'A', 'C']);
});

test('a list keeps the order it made for a carried item let go in the gap the moment it crosses', async ({page}) => {
  const {list, held} = await tradedAsWeHover(page, `${slidingTheNeighbors}?demos-changes-place=jumps`);

  await held.letGoInTheGap();

  await expect(list.eventsSent).toContainText('dragend');
  await expect(list.items).toHaveText(['B', 'A', 'C']);
});

test('a list whose crossed neighbor jumps keeps the trade it made as we hover once the item is let go', async ({page}) => {
  const {list, held} = await tradedAsWeHover(page, `${slidingTheNeighbors}?demos-changes-place=jumps`);

  await held.letGo();

  await expect(list.eventsSent).toContainText('dragend');
  await expect(list.items).toHaveText(['B', 'A', 'C']);
});

test('for a reader who asks for less motion, carrying the held item back across the neighbor it traded with trades again', async ({page}) => {
  const {list, held} = await tradedAsWeHover(page, slidingTheNeighbors);

  await held.carryBack();

  await expect(list.items).toHaveText(['A', 'B', 'C']);
});

test('a list that takes its order on the drop puts every moved item in its new place at once for a reader who asks for less motion', async ({page}) => {
  await page.goto(`${slidingTheNeighbors}?demos-makes-room=drop`);
  const list = landingList(page, 'The neighbor that slides');

  const held = await list.holdOver('A', 'C');
  await expect(list.items).toHaveText(['A', 'B', 'C']);
  await held.letGo();

  await expect(list.items).toHaveText(['B', 'C', 'A']);
});
