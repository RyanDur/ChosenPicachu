import {nothing, some} from '@ryandur/sand';
import {Sort} from '@components/DragSortableTable/model';
import {choicesMessage} from '../../readerChoices';
import {columnSortMessage} from '../columnSortMessage';

describe('the ordering told between the page and its frame', () => {
  test('should carry the measure and direction told', () => {
    const message = columnSortMessage.telling(some<Sort>({column: 'volume', direction: 'descending'}));

    expect(columnSortMessage.heard(message).mBind(ordering => ordering).orNull())
      .toEqual({column: 'volume', direction: 'descending'});
  });

  test('should carry no ordering when told there is none, as on Back past the first sort', () => {
    const message = columnSortMessage.telling(nothing());

    expect(columnSortMessage.heard(message).map(ordering => ordering.isNothing).orNull()).toBe(true);
  });

  test('should not be heard in the reader’s other choices', () => {
    const message = choicesMessage.telling({widths: 'sized', numbers: 'market', ordered: 'volume,descending'});

    expect(columnSortMessage.heard(message).isNothing).toBe(true);
  });
});
