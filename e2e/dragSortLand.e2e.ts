import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {pillSwitch, threeItemsWindow} from './__test_support';

test('a list hears the drop and keeps its order while it accepts, and hears no drop once the reader has it refuse', async ({page}) => {
  await page.goto('demos/drag-and-drop/where-it-may-land/');
  const list = threeItemsWindow(page, 'The list that takes a drop');

  await test.step('it accepts', async () => {
    await (await list.holdOver('A', 'C')).letGo();

    await expect.soft(list.eventsSent).toHaveText(/drop on C → dragend$/);
    await expect.soft(list.items).toHaveText(['A', 'B', 'C']);
  });

  await test.step('it refuses', async () => {
    await pillSwitch(page, 'The items').choose('refuse the drop');
    await expect(list.eventsSent).toContainText('none yet');

    await (await list.holdOver('A', 'B')).letGo();

    await expect.soft(list.eventsSent).toHaveText(/dragover on B ×\d+ → dragend, with no drop$/);
  });
});
