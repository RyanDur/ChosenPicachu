import {bothWorlds} from '../../frame/__test_support';
import {OrderedRowsTable} from '../OrderedRowsTable';
import orderedRowsHtml from '../OrderedRowsTable/vanilla/ordered-rows-table.html?raw';
import {orderingBoot} from '../../frame/vanilla/ordering';

describe('the two worlds of part 8 deal the same table', () => {
  test('should stand the frame markup exactly as the react table renders', async () => {
    const {react, vanilla} = await bothWorlds.shapesOf(<OrderedRowsTable/>, orderedRowsHtml, orderingBoot.into);

    expect(vanilla).toEqual(react);
  });
});
