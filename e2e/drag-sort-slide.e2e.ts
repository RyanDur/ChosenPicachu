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

test('a list whose crossed neighbor slides keeps the trade it made as we hover once the item is let go', async ({page}) => {
  const {list, held} = await tradedAsWeHover(page, slidingTheNeighbors);

  await held.letGo();

  await expect(list.eventsSent).toContainText('dragend');
  await expect(list.items).toHaveText(['B', 'A', 'C']);
});

test('a list whose crossed neighbor jumps keeps the trade it made as we hover once the item is let go', async ({page}) => {
  const {list, held} = await tradedAsWeHover(page, `${slidingTheNeighbors}?demos-changes-place=jumps`);

  await held.letGo();

  await expect(list.eventsSent).toContainText('dragend');
  await expect(list.items).toHaveText(['B', 'A', 'C']);
});

test('for a reader who asks for less motion, a neighbor that slides ends its slide at once, so carrying the item back trades again', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  const {list, held} = await tradedAsWeHover(page, slidingTheNeighbors);

  await held.carryOnTo('B');

  await expect(list.items).toHaveText(['A', 'B', 'C']);
});
