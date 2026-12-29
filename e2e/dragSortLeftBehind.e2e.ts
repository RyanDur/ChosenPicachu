import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {landingList, pillSwitch} from './__test_support';

test('the item we lifted keeps the place it traded for as we hovered, whether it fades or stays', async ({page}) => {
  await page.goto('demos/drag-and-drop/the-item-left-behind/');
  const list = landingList(page, 'The item we lifted');

  await test.step('it fades', async () => {
    const held = await list.holdAcross('A', 'B');
    await expect.soft(list.items).toHaveText(['B', 'A', 'C']);
    await held.letGo();

    await expect.soft(list.eventsSent).toContainText('dragend');
    await expect.soft(list.items).toHaveText(['B', 'A', 'C']);
  });

  await test.step('it stays', async () => {
    await pillSwitch(page, 'The item we lifted').choose('stays');
    await expect(list.items).toHaveText(['A', 'B', 'C']);

    const held = await list.holdAcross('A', 'B');
    await expect.soft(list.items).toHaveText(['B', 'A', 'C']);
    await held.letGo();

    await expect.soft(list.eventsSent).toContainText('dragend');
    await expect.soft(list.items).toHaveText(['B', 'A', 'C']);
  });
});
