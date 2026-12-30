import {threeItems} from '../../threeItems';
import {dropReading} from '../dropReading';

describe('a list that moves the item on the drop, reading during the drag', () => {
  it('should move the item it holds, even when the payload names another', () => {
    const lifted = [threeItems.started({on: 'A'}), threeItems.draggedOver('C')]
      .reduce(threeItems.next, threeItems.untouched({slidesMovedItem: false}));
    const carried = dropReading.carried('moves on the drop, reading during the drag', {readPayload: () => 'B', sent: lifted.sent});

    expect(threeItems.next(lifted, threeItems.dropped({on: 'C', carried})).order).toEqual(['B', 'C', 'A']);
  });
});
