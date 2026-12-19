import {bothWorlds} from '../../Frame/__test_support';
import {OrderedRowsTable} from '../OrderedRowsTable';
import orderedRowsHtml from '../OrderedRowsTable/Vanilla/ordered-rows-table.html?raw';
import {orderingBoot} from '../../Frame/Vanilla/ordering';

describe('the two worlds of part 8 deal the same table', () => {
  test('should stand the frame markup exactly as the react table renders', async () => {
    const {react, vanilla} = await bothWorlds.shapesOf(<OrderedRowsTable/>, orderedRowsHtml, orderingBoot.into);

    expect(vanilla).toEqual(react);
  });
});
