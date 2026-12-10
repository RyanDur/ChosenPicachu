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

test('a list whose crossed neighbor jumps keeps the trade it made as we hover once the item is let go', async ({page}) => {
  const {list, held} = await tradedAsWeHover(page, `${slidingTheNeighbors}?demos-changes-place=jumps`);

  await held.letGo();

  await expect(list.eventsSent).toContainText('dragend');
  await expect(list.items).toHaveText(['B', 'A', 'C']);
});

test('a crossed neighbor’s slide ends at once for a reader who asks for less motion, so carrying the item back trades again', async ({page}) => {
  const {list, held} = await tradedAsWeHover(page, slidingTheNeighbors);

  await expect.poll(() => held.isOver('B'), {message: 'B slides out from under the held item'}).toBe(false);

  await held.carryOnTo('B');

  await expect(list.items).toHaveText(['A', 'B', 'C']);
});
