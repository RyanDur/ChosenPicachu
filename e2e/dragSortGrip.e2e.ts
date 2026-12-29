import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {sortableList} from './__test_support';

const keyboardReorderAddress = 'demos/drag-and-drop/the-same-moves-from-the-keyboard/';

test('on the keyboard part, an item pulled by its letter stays, one let go on the list keeps its new place, one let go away from the list goes back, and one carried back is where it started', async ({page}) => {
  await page.goto(keyboardReorderAddress);
  const list = sortableList(page);

  await test.step('pulled by its letter, off its grip', async () => {
    await expect(list.grip('A')).toBeEnabled();

    await list.pressOnItsLetterAndPullOnto('A', 'C');
    await expect.poll(list.atRest).toBe(true);

    await expect(list.items).toHaveText(['A', 'B', 'C']);
    await expect.soft(list.heard).toHaveText('nothing yet');
  });

  await test.step('let go the moment it crosses', async () => {
    await list.letGoTheMomentItCrosses('A', 'B');

    await expect(list.items).toHaveText(['B', 'A', 'C']);
    await expect.soft(list.heard).toHaveText('A moved to 2 of 3');
  });

  await test.step('let go in the gap between two items', async () => {
    await expect.poll(list.atRest).toBe(true);
    const carried = await list.carry('B', 'A');
    await expect(list.items).toHaveText(['A', 'B', 'C']);
    await expect.poll(list.atRest).toBe(true);

    await carried.letGoInTheGap();

    await expect(list.items).toHaveText(['A', 'B', 'C']);
    await expect.soft(list.heard).toHaveText('B moved to 2 of 3');
  });

  await test.step('let go away from the list', async () => {
    await expect.poll(list.atRest).toBe(true);
    const carried = await list.carry('A', 'C');
    await expect(list.items).toHaveText(['B', 'C', 'A']);

    await carried.letGoAwayFromTheList();

    await expect(list.items).toHaveText(['A', 'B', 'C']);
    await expect.soft(list.heard).toHaveText('A went back to 1 of 3');
  });

  await test.step('carried back to where it started, then let go away from the list', async () => {
    await expect.poll(list.atRest).toBe(true);
    const carried = await list.carry('A', 'B');
    await expect(list.heard).toHaveText('A moved to 2 of 3');
    await expect.poll(list.atRest).toBe(true);
    await carried.carryBackAcross('B');
    await expect(list.heard).toHaveText('A moved to 1 of 3');

    await carried.letGoAwayFromTheList();

    await expect(list.items).toHaveText(['A', 'B', 'C']);
    await expect.soft(list.heard).toHaveText('A moved to 1 of 3');
  });
});

test('on the keyboard part, a dragged item says where it landed, and the arrow keys move it on from there with one focus on its grip', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  await page.goto(keyboardReorderAddress);
  const list = sortableList(page);

  await (await list.carry('A', 'C')).drop();

  await expect.poll(list.seats).toEqual(['B', 'C', 'A']);
  await expect(list.heard).toHaveText('A moved to 3 of 3');
  await expect.poll(list.atRest).toBe(true);

  await list.focusTheGripOf('A');
  await page.keyboard.press('ArrowLeft');
  await expect.poll(list.seats).toEqual(['B', 'A', 'C']);
  await expect(list.heard).toHaveText('A moved to 2 of 3');
  await expect(list.grip('A')).toBeFocused();
  await expect.poll(list.atRest).toBe(true);

  await page.keyboard.press('ArrowRight');
  await expect.poll(list.seats).toEqual(['B', 'C', 'A']);
  await expect(list.heard).toHaveText('A moved to 3 of 3');
  await expect(list.grip('A')).toBeFocused();
  await expect.poll(list.atRest).toBe(true);

  await page.keyboard.press('ArrowLeft');
  await expect.poll(list.seats).toEqual(['B', 'A', 'C']);
  await expect(list.heard).toHaveText('A moved to 2 of 3');
  await expect(list.grip('A')).toBeFocused();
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
