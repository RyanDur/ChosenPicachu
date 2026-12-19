import {bothWorlds} from '../../Frame/__test_support';
import {ArrangedRowsTable} from '../ArrangedRowsTable';
import arrangedRowsHtml from '../ArrangedRowsTable/Vanilla/arranged-rows-table.html?raw';
import {arrangedRowsBoot} from '../ArrangedRowsTable/Vanilla/boot';

describe('the two worlds of part 7 deal the same table', () => {
  test('should stand the frame markup exactly as the react table renders', async () => {
    const {react, vanilla} = await bothWorlds.shapesOf(<ArrangedRowsTable/>, arrangedRowsHtml, arrangedRowsBoot.into);

    expect(vanilla).toEqual(react);
  });
});
