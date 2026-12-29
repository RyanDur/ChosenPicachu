import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {pillSwitch, threeItemsFigure} from './__test_support';

test('a drop puts the item where it landed, and leaves the list as it was once the reader has it ignored', async ({page}) => {
  await page.goto('demos/drag-and-drop/the-order-changes/');
  const list = threeItemsFigure(page, 'The drop that moves an item');

  await test.step('the drop moves the item', async () => {
    await (await list.holdOver('A', 'C')).letGo();

    await expect.soft(list.items).toHaveText(['B', 'C', 'A']);
    await expect.soft(list.eventsSent).toHaveText(/drop on C → dragend$/);
  });

  await test.step('the drop is ignored', async () => {
    await pillSwitch(page, 'The drop').choose('is ignored');
    await expect(list.items).toHaveText(['A', 'B', 'C']);

    await (await list.holdOver('A', 'C')).letGo();

    await expect.soft(list.eventsSent).toHaveText(/drop on C → dragend$/);
    await expect.soft(list.items).toHaveText(['A', 'B', 'C']);
  });
});
