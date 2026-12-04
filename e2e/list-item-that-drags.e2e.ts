import {test} from './__test_support/journey';
import {itemThatLifts} from './__test_support';

test.describe('on a wide window with the parts panel open', {tag: '@desktop'}, () => {
  test('nothing covers an item the reader presses', async ({page}) => {
    await page.goto('demos/drag-and-drop/?demos-parts=shown');

    await itemThatLifts(page).item('B').click({trial: true});
  });
});
