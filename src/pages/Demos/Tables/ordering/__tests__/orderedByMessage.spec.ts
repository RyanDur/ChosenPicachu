import {nothing, some} from '@ryandur/sand';
import {Sort} from '@components/DragSortableTable/model';
import {choicesMessage} from '../../readerChoices';
import {orderedByMessage} from '../orderedByMessage';

describe('the ordering told between the page and its frame', () => {
  test('should carry the measure and direction told', () => {
    const message = orderedByMessage.telling(some<Sort>({column: 'volume', direction: 'descending'}));

    expect(orderedByMessage.heard(message).mBind(ordering => ordering).orNull())
      .toEqual({column: 'volume', direction: 'descending'});
  });

  test('should carry no ordering when told there is none, as on Back past the first sort', () => {
    const message = orderedByMessage.telling(nothing());

    expect(orderedByMessage.heard(message).map(ordering => ordering.isNothing).orNull()).toBe(true);
  });

  test('should not be heard in the reader’s other choices', () => {
    const message = choicesMessage.telling({widths: 'sized', numbers: 'market', ordered: 'volume,descending'});

    expect(orderedByMessage.heard(message).isNothing).toBe(true);
  });
});
