import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {landingList, pillSwitch} from './__test_support';

const makingRoom = 'demos/drag-and-drop/making-room/';

test('a list that makes room as we hover trades an item with its neighbor before the drop', async ({page}) => {
  await page.goto(makingRoom);
  const list = landingList(page, 'The list that makes room');

  await list.holdAcross('A', 'B');

  await expect(list.items).toHaveText(['B', 'A', 'C']);
});

test('a list that makes room as we hover keeps the trade when the item is let go the moment it crosses', async ({page}) => {
  await page.goto(makingRoom);
  const list = landingList(page, 'The list that makes room');

  await list.letGoTheMomentItCrosses('A', 'B');

  await expect(list.eventsSent).toContainText('dragend');
  await expect(list.items).toHaveText(['B', 'A', 'C']);
});

test('a list that makes room as we hover trades the two back when the item is carried back', async ({page}) => {
  await page.goto(makingRoom);
  const list = landingList(page, 'The list that makes room');
  const held = await list.holdAcross('A', 'B');
  await expect(list.items).toHaveText(['B', 'A', 'C']);

  await held.carryOnTo('B');

  await expect(list.items).toHaveText(['A', 'B', 'C']);
});

test('a list that makes room as we hover keeps the room it made when the item is let go beside the items', async ({page}) => {
  await page.goto(makingRoom);
  const list = landingList(page, 'The list that makes room');
  const held = await list.holdAcross('A', 'B');
  await expect(list.items).toHaveText(['B', 'A', 'C']);
  await held.carryOnTo('C');
  await expect(list.items).toHaveText(['B', 'C', 'A']);

  await held.letGoBesideTheItems();

  await expect(list.eventsSent).toContainText('drop on the list → dragend');
  await expect(list.items).toHaveText(['B', 'C', 'A']);
});

test('a list that makes room on the drop holds its shape while the item crosses its neighbors', {tag: ['@chromium', '@firefox']}, async ({page}) => {
  await page.goto(`${makingRoom}?demos-makes-room=drop`);
  const list = landingList(page, 'The list that makes room');

  await list.holdOver('A', 'C');

  await expect(list.items).toHaveText(['A', 'B', 'C']);
});

test('a list that makes room on the drop takes the new order once, at the release', {tag: ['@chromium', '@firefox']}, async ({page}) => {
  await page.goto(`${makingRoom}?demos-makes-room=drop`);
  const list = landingList(page, 'The list that makes room');

  await (await list.holdOver('A', 'C')).letGo();

  await expect(list.eventsSent).toHaveText(/drop on C → dragend$/);
  await expect(list.items).toHaveText(['B', 'C', 'A']);
});

test('a list that makes room on the drop starts fresh, its order and its events, when the reader switches to as we hover', async ({page}) => {
  await page.goto(`${makingRoom}?demos-makes-room=drop`);
  const list = landingList(page, 'The list that makes room');
  await (await list.holdOver('A', 'C')).letGo();
  await expect(list.items).toHaveText(['B', 'C', 'A']);

  await pillSwitch(page, 'The list makes room').choose('as we hover');

  await expect(list.items).toHaveText(['A', 'B', 'C']);
  await expect(list.eventsSent).toHaveText(/^Events the browser sent\s*none yet$/);
});

test('a list that makes room on the drop starts fresh when the reader switches away and back', {tag: ['@chromium', '@firefox']}, async ({page}) => {
  await page.goto(`${makingRoom}?demos-makes-room=drop`);
  const list = landingList(page, 'The list that makes room');
  const choice = pillSwitch(page, 'The list makes room');
  await (await list.holdOver('A', 'C')).letGo();
  await expect(list.items).toHaveText(['B', 'C', 'A']);
  await choice.choose('as we hover');

  await choice.choose('on the drop');

  await expect(list.items).toHaveText(['A', 'B', 'C']);
  await expect(list.eventsSent).toHaveText(/^Events the browser sent\s*none yet$/);
});

const whatDragoverRead = {
  chromium: 'dragover read it and got nothing back. The lifted item, A, came from our own script.',
  firefox: 'dragover read “A” from it.',
  webkit: 'dragover read it and got nothing back. The lifted item, A, came from our own script.'
};

test('the payload line says what dragover could read in this browser, when the list makes room on the drop', {tag: ['@chromium', '@firefox', '@webkit']}, async ({page, browserName}) => {
  await page.goto(`${makingRoom}?demos-makes-room=drop`);
  const list = landingList(page, 'The list that makes room');

  await (await list.holdOver('A', 'C')).letGo();

  await expect(list.payload).toHaveText(`The payload during the drag: ${whatDragoverRead[browserName]}`);
});

test('the payload line says what dragover could read in this browser, when the list makes room as we hover', {tag: ['@chromium', '@firefox', '@webkit']}, async ({page, browserName}) => {
  await page.goto(makingRoom);
  const list = landingList(page, 'The list that makes room');

  const held = await list.holdAcross('A', 'B');
  await expect(list.items).toHaveText(['B', 'A', 'C']);
  await held.letGo();

  await expect(list.payload).toHaveText(`The payload during the drag: ${whatDragoverRead[browserName]}`);
});
