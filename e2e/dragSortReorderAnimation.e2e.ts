import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {pillSwitch, threeItemsFigure} from './__test_support';

const reorderAnimationAddress = 'demos/drag-and-drop/sliding-the-neighbors/';

test('a list that makes room as we hover keeps the trade once the item is let go, whether the crossed neighbor slides or jumps, and trades again when the item is carried back', async ({page}) => {
  await page.goto(reorderAnimationAddress);
  const list = threeItemsFigure(page, 'The neighbor that slides');

  await test.step('it slides', async () => {
    const held = await list.holdAcross('A', 'B');
    await expect(list.order).toHaveText(['B', 'A', 'C']);
    await held.letGo();

    await expect(list.eventsSent).toContainText('dragend');
    await expect(list.order).toHaveText(['B', 'A', 'C']);
  });

  await test.step('carried back across the neighbor it traded with, for a reader who asks for less motion', async () => {
    await expect.poll(list.atRest).toBe(true);
    const held = await list.holdAcross('B', 'A');
    await expect(list.order).toHaveText(['A', 'B', 'C']);
    await expect.poll(list.atRest).toBe(true);
    await held.carryBack();

    await expect(list.order).toHaveText(['B', 'A', 'C']);
    await held.letGo();
    await expect.soft(list.eventsSent).toContainText('dragend');
  });

  await test.step('it jumps', async () => {
    await pillSwitch(page, 'An item that changes place').choose('jumps there');
    await expect(list.order).toHaveText(['A', 'B', 'C']);

    const held = await list.holdAcross('A', 'B');
    await expect(list.order).toHaveText(['B', 'A', 'C']);
    await held.letGo();

    await expect(list.eventsSent).toContainText('dragend');
    await expect(list.order).toHaveText(['B', 'A', 'C']);
  });
});

test('a list that makes room on the drop keeps its order through the hover and moves the item at the drop, whether the moved items slide or jump', async ({page}) => {
  await page.goto(reorderAnimationAddress);
  const list = threeItemsFigure(page, 'The neighbor that slides');
  await pillSwitch(page, 'The list makes room').choose('on the drop');
  await expect(pillSwitch(page, 'The list makes room').pill('on the drop')).toBeChecked();

  await test.step('they slide', async () => {
    const held = await list.holdOver('A', 'C');
    await expect(list.order).toHaveText(['A', 'B', 'C']);
    await held.letGo();

    await expect(list.order).toHaveText(['B', 'C', 'A']);
  });

  await test.step('they jump', async () => {
    await pillSwitch(page, 'An item that changes place').choose('jumps there');
    await expect(list.order).toHaveText(['A', 'B', 'C']);

    const held = await list.holdOver('A', 'C');
    await expect(list.order).toHaveText(['A', 'B', 'C']);
    await held.letGo();

    await expect(list.order).toHaveText(['B', 'C', 'A']);
  });
});
