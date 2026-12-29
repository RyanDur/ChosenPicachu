import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {pillSwitch, threeItemsFigure} from './__test_support';

const reorderTimingAddress = 'demos/drag-and-drop/making-room/';

test('a list that makes room as we hover keeps the trade when the item is let go the moment it crosses', async ({page}) => {
  await page.goto(reorderTimingAddress);
  const list = threeItemsFigure(page, 'The list that makes room');

  await list.letGoTheMomentItCrosses('A', 'B');

  await expect(list.eventsSent).toContainText('dragend');
  await expect(list.items).toHaveText(['B', 'A', 'C']);
});

test('a list that makes room as we hover keeps the room it made when the item is let go beside the items', async ({page}) => {
  await page.goto(reorderTimingAddress);
  const list = threeItemsFigure(page, 'The list that makes room');
  const held = await list.holdAcross('A', 'B');
  await expect(list.items).toHaveText(['B', 'A', 'C']);
  await held.carryOnTo('C');
  await expect(list.items).toHaveText(['B', 'C', 'A']);

  await held.letGoBesideTheItems();

  await expect(list.eventsSent).toContainText('drop on the list → dragend');
  await expect(list.items).toHaveText(['B', 'C', 'A']);
});

test('a list that makes room on the drop holds its shape while the item crosses its neighbors', async ({page}) => {
  await page.goto(`${reorderTimingAddress}?demos-makes-room=drop`);
  const list = threeItemsFigure(page, 'The list that makes room');

  await list.holdOver('A', 'C');

  await expect(list.items).toHaveText(['A', 'B', 'C']);
});

test('a list that makes room on the drop takes the new order once, at the release', async ({page}) => {
  await page.goto(`${reorderTimingAddress}?demos-makes-room=drop`);
  const list = threeItemsFigure(page, 'The list that makes room');

  await (await list.holdOver('A', 'C')).letGo();

  await expect(list.eventsSent).toHaveText(/drop on C → dragend$/);
  await expect(list.items).toHaveText(['B', 'C', 'A']);
});

test('a list that makes room on the drop starts fresh when the reader switches away and back', async ({page}) => {
  await page.goto(`${reorderTimingAddress}?demos-makes-room=drop`);
  const list = threeItemsFigure(page, 'The list that makes room');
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

test('the payload line says what dragover could read in this browser, whether the list makes room on the drop or as we hover', {tag: ['@firefox', '@webkit']}, async ({page, browserName}) => {
  await page.goto(`${reorderTimingAddress}?demos-makes-room=drop`);
  const list = threeItemsFigure(page, 'The list that makes room');

  await test.step('on the drop', async () => {
    await (await list.holdOver('A', 'C')).letGo();

    await expect.soft(list.payload).toHaveText(`The payload during the drag: ${whatDragoverRead[browserName]}`);
  });

  await test.step('as we hover', async () => {
    await pillSwitch(page, 'The list makes room').choose('as we hover');
    await expect(list.payload).toContainText('drag an item');

    const held = await list.holdAcross('A', 'B');
    await expect.soft(list.items).toHaveText(['B', 'A', 'C']);
    await held.letGo();

    await expect.soft(list.payload).toHaveText(`The payload during the drag: ${whatDragoverRead[browserName]}`);
  });
});
