import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {liftedItem, paintWait, pillSwitch, threeItemsFigure} from './__test_support';

test('the item we lifted fades or stays where it was as the reader chose, and keeps the place it traded for as we hovered', async ({page}) => {
  await page.goto('demos/drag-and-drop/the-item-left-behind/');
  const list = threeItemsFigure(page, 'The item we lifted');

  await test.step('it fades', async () => {
    const held = await list.holdAcross('A', 'B');
    await expect.soft(list.order).toHaveText(['B', 'A', 'C']);
    await expect.poll(() => liftedItem.hasFaded(list.named('A'))).toBe(true);
    await held.letGo();

    await expect.soft(list.eventsSent).toContainText('dragend');
    await expect.soft(list.order).toHaveText(['B', 'A', 'C']);
  });

  await test.step('it stays', async () => {
    await pillSwitch(page, 'The item we lifted').choose('stays');
    await expect(list.order).toHaveText(['A', 'B', 'C']);

    const held = await list.holdAcross('A', 'B');
    await expect.soft(list.order).toHaveText(['B', 'A', 'C']);
    await paintWait.twoFrames(page);
    expect.soft(await liftedItem.hasFaded(list.named('A'))).toBe(false);
    await held.letGo();

    await expect.soft(list.eventsSent).toContainText('dragend');
    await expect.soft(list.order).toHaveText(['B', 'A', 'C']);
  });
});
