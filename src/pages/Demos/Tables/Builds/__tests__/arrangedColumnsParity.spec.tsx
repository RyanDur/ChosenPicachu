import {bothWorlds} from '../../Frame/__test_support';
import {ArrangedColumnsTable} from '../ArrangedColumnsTable';
import arrangedColumnsHtml from '../ArrangedColumnsTable/Vanilla/arranged-columns-table.html?raw';
import {arrangedColumnsBoot} from '../ArrangedColumnsTable/Vanilla/boot';

describe('the two worlds of part 6 deal the same table', () => {
  test('should stand the frame markup exactly as the react table renders', async () => {
    const {react, vanilla} = await bothWorlds.shapesOf(
      <ArrangedColumnsTable/>, arrangedColumnsHtml, arrangedColumnsBoot.into);

    expect(vanilla).toEqual(react);
  });
});
