import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {hydration, sortableList} from './__test_support';

test('a list takes the new order the moment the carried item crosses a neighbor', async ({page}) => {
  await page.goto('demos/drag-and-drop/');
  const list = sortableList(page);

  const carried = await list.carry('A', 'C');

  await expect.poll(list.seats).toEqual(['B', 'C', 'A']);
  await carried.drop();
});

test('an arrow key walks an item past its neighbor, and back', async ({page}) => {
  await page.goto('demos/drag-and-drop/');
  const list = sortableList(page);

  await list.stepByKey('A', 'ArrowRight');
  await expect.poll(list.seats).toEqual(['B', 'A', 'C']);
  await expect.poll(list.atRest).toBe(true);

  await list.stepByKey('A', 'ArrowLeft');

  await expect.poll(list.seats).toEqual(['A', 'B', 'C']);
});

test('a list keeps following a carried item back across a neighbor, so the drag has not ended under the reader', async ({page}) => {
  await page.goto('demos/drag-and-drop/');
  const list = sortableList(page);
  const carried = await list.carry('A', 'C');
  await expect(list.moveReport).toHaveText('A moved to 3 of 3');

  await expect.poll(list.atRest).toBe(true);
  await carried.carryOnTo('C');

  await expect(list.moveReport).toHaveText('A moved to 2 of 3');
  await carried.drop();
});

test('a list keeps the order it made for a carried item let go the moment it crosses', async ({page}) => {
  await page.goto('demos/drag-and-drop/');
  const list = sortableList(page);

  await list.letGoTheMomentItCrosses('A', 'B');

  await expect.poll(list.seats).toEqual(['B', 'A', 'C']);
  await expect(list.moveReport).toHaveText('A moved to 2 of 3');
});

test('a list keeps the order it made for a carried item let go in the gap between two items, and says where it landed', async ({page}) => {
  await page.goto('demos/drag-and-drop/');
  const list = sortableList(page);
  const carried = await list.carry('A', 'B');
  await expect.poll(list.seats).toEqual(['B', 'A', 'C']);
  await expect.poll(list.atRest).toBe(true);

  await carried.letGoInTheGap();

  await expect.poll(list.seats).toEqual(['B', 'A', 'C']);
  await expect(list.moveReport).toHaveText('A moved to 2 of 3');
});

test('a drag let go away from the list puts the item back where it started, and says so', async ({page}) => {
  await page.goto('demos/drag-and-drop/');
  const list = sortableList(page);
  const carried = await list.carry('A', 'C');
  await expect.poll(list.seats).toEqual(['B', 'C', 'A']);

  await carried.letGoAwayFromTheList();

  await expect.poll(list.seats).toEqual(['A', 'B', 'C']);
  await expect(list.moveReport).toHaveText('A went back to 1 of 3');
});

test('a drag carried back to where it started and let go away from the list does not say the item went back', async ({page}) => {
  await page.goto('demos/drag-and-drop/');
  const list = sortableList(page);
  const carried = await list.carry('A', 'B');
  await expect(list.moveReport).toHaveText('A moved to 2 of 3');
  await expect.poll(list.atRest).toBe(true);
  await carried.carryOnTo('B');
  await expect(list.moveReport).toHaveText('A moved to 1 of 3');

  await carried.letGoAwayFromTheList();

  await expect.poll(list.seats).toEqual(['A', 'B', 'C']);
  await expect(list.moveReport).toHaveText('A moved to 1 of 3');
});

test('a dragged item says where it landed', async ({page}) => {
  await page.goto('demos/drag-and-drop/');
  const list = sortableList(page);

  await (await list.carry('A', 'C')).drop();

  await expect.poll(list.seats).toEqual(['B', 'C', 'A']);
  await expect(list.moveReport).toHaveText('A moved to 3 of 3');
});

test('a finger pressed on a grip and taken over by the browser leaves its item at rest', {tag: '@iPhone'}, async ({page, browserName}) => {
  test.skip(browserName !== 'chromium', 'only Chromium\'s DevTools protocol cancels a finger');
  await page.goto('demos/drag-and-drop/');
  const list = sortableList(page);
  const finger = await list.fingerOnTheGrip('A');
  await expect(list.item('A')).toHaveAttribute('draggable', 'true');

  await finger.takenOverByTheBrowser();

  await expect(list.item('A')).toHaveAttribute('draggable', 'false');
});

test('given the drag sort tab before its script runs, a grip is disabled; once the script runs, a drag from it moves the item', async ({page}) => {
  const address = 'demos/drag-and-drop/';
  await hydration(page).holdBack(address);
  await page.goto(address);
  const list = sortableList(page);

  await expect(list.grip('A')).toBeDisabled();
  await hydration(page).release();

  const carried = await list.carry('A', 'C');
  await expect.poll(list.seats).toEqual(['B', 'C', 'A']);
  await carried.drop();
});
