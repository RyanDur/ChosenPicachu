import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {sortableList} from './__test_support';

const keyboardReorderAddress = 'demos/drag-and-drop/the-same-moves-from-the-keyboard/';

test('on the keyboard part, an item pressed on its letter, off its grip, and pulled across its neighbors stays where it was', async ({page}) => {
  await page.goto(keyboardReorderAddress);
  const list = sortableList(page);
  await expect(list.grip('A')).toBeEnabled();

  await list.pressOnItsLetterAndPullOnto('A', 'C');
  await expect.poll(list.atRest).toBe(true);

  await expect.poll(list.seats).toEqual(['A', 'B', 'C']);
  await expect(list.heard).toHaveText('nothing yet');
});

test('on the keyboard part, an arrow key walks an item past its neighbor, and back', async ({page}) => {
  await page.goto(keyboardReorderAddress);
  const list = sortableList(page);

  await list.stepByKey('A', 'ArrowRight');
  await expect.poll(list.seats).toEqual(['B', 'A', 'C']);
  await expect.poll(list.atRest).toBe(true);

  await list.stepByKey('A', 'ArrowLeft');

  await expect.poll(list.seats).toEqual(['A', 'B', 'C']);
});

test('on the keyboard part, the list keeps the order it made for a carried item let go the moment it crosses', async ({page}) => {
  await page.goto(keyboardReorderAddress);
  const list = sortableList(page);

  await list.letGoTheMomentItCrosses('A', 'B');

  await expect.poll(list.seats).toEqual(['B', 'A', 'C']);
  await expect(list.heard).toHaveText('A moved to 2 of 3');
});

test('on the keyboard part, the list keeps the order it made for a carried item let go in the gap between two items, and says where it landed', async ({page}) => {
  await page.goto(keyboardReorderAddress);
  const list = sortableList(page);
  const carried = await list.carry('A', 'B');
  await expect.poll(list.seats).toEqual(['B', 'A', 'C']);
  await expect.poll(list.atRest).toBe(true);

  await carried.letGoInTheGap();

  await expect.poll(list.seats).toEqual(['B', 'A', 'C']);
  await expect(list.heard).toHaveText('A moved to 2 of 3');
});

test('on the keyboard part, a drag let go away from the list puts the item back where it started, and says so', async ({page}) => {
  await page.goto(keyboardReorderAddress);
  const list = sortableList(page);
  const carried = await list.carry('A', 'C');
  await expect.poll(list.seats).toEqual(['B', 'C', 'A']);

  await carried.letGoAwayFromTheList();

  await expect.poll(list.seats).toEqual(['A', 'B', 'C']);
  await expect(list.heard).toHaveText('A went back to 1 of 3');
});

test('on the keyboard part, a drag carried back to where it started and let go away from the list does not say the item went back', async ({page}) => {
  await page.goto(keyboardReorderAddress);
  const list = sortableList(page);
  const carried = await list.carry('A', 'B');
  await expect(list.heard).toHaveText('A moved to 2 of 3');
  await expect.poll(list.atRest).toBe(true);
  await carried.carryOnTo('B');
  await expect(list.heard).toHaveText('A moved to 1 of 3');

  await carried.letGoAwayFromTheList();

  await expect.poll(list.seats).toEqual(['A', 'B', 'C']);
  await expect(list.heard).toHaveText('A moved to 1 of 3');
});

test('on the keyboard part, a dragged item says where it landed', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  await page.goto(keyboardReorderAddress);
  const list = sortableList(page);

  await (await list.carry('A', 'C')).drop();

  await expect.poll(list.seats).toEqual(['B', 'C', 'A']);
  await expect(list.heard).toHaveText('A moved to 3 of 3');
});

test('on the keyboard part, an item dropped past its neighbor has carried its name there', async ({page}) => {
  await page.goto(keyboardReorderAddress);
  const list = sortableList(page);

  await (await list.carry('A', 'B')).drop();

  await expect.poll(list.wordsDropped).toBe('A');
});

// only Chromium's DevTools protocol cancels a finger
test('on the keyboard part, a finger pressed on a grip and taken over by the browser leaves its item at rest', {tag: '@iPhone'}, async ({page}) => {
  await page.goto(keyboardReorderAddress);
  const list = sortableList(page);
  const finger = await list.fingerOnTheGrip('A');
  await expect(list.item('A')).toHaveAttribute('draggable', 'true');

  await finger.takenOverByTheBrowser();

  await expect(list.item('A')).toHaveAttribute('draggable', 'false');
});
