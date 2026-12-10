import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {sortableList} from './__test_support';

test('on the keyboard part, an item pressed on its letter, off its grip, and pulled across its neighbors stays where it was', async ({page}) => {
  await page.goto('demos/drag-and-drop/the-same-moves-from-the-keyboard/');
  const list = sortableList(page);
  await expect(list.grip('A')).toBeEnabled();

  await list.pressOnItsLetterAndPullOnto('A', 'C');
  await expect.poll(list.atRest).toBe(true);

  await expect.poll(list.seats).toEqual(['A', 'B', 'C']);
  await expect(page.getByRole('status', {name: 'What a screen reader hears', exact: true})).toHaveText('nothing yet');
});
