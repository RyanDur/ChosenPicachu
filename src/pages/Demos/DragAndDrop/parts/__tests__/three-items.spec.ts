import {nothing, some} from '@ryandur/sand';
import {Happened, threeItems} from '../three-items';
import {eventsSent} from '../events-sent';
import {slideStarts} from '../../slide-starts';
import {atTheDrop} from '../atTheDrop';

const after = (...happenings: Happened[]) =>
  happenings.reduce(threeItems.next, threeItems.untouched({slidesTheMoved: false}));

const afterSliding = (...happenings: Happened[]) =>
  happenings.reduce(threeItems.next, threeItems.untouched({slidesTheMoved: true}));

const box = {left: 100, width: 80};

const pointerAt = (pointerX: number, drawnAt = 1) => ({...box, pointerX, drawnAt});

describe('the three items', () => {
  it('move an item lifted from the list to where it lands', () => {
    const {order} = after(
      threeItems.started({on: 'A'}), threeItems.draggedOver('C'), threeItems.dropped({on: 'C', carried: some('A')}));

    expect(order).toEqual(['B', 'C', 'A']);
  });

  it('move an item lifted from lower in the list up to where it lands', () => {
    const {order} = after(
      threeItems.started({on: 'C'}), threeItems.draggedOver('A'), threeItems.dropped({on: 'A', carried: some('C')}));

    expect(order).toEqual(['C', 'A', 'B']);
  });

  it('keep their order when a drop reads nothing from the payload', () => {
    const {order} = after(threeItems.started({on: 'A'}), threeItems.draggedOver('C'), threeItems.dropped({on: 'C', carried: nothing()}));

    expect(order).toEqual(['A', 'B', 'C']);
  });

  it('keep their order for text that names an item but was dragged from outside the list', () => {
    const {order} = after(threeItems.draggedOver('A'), threeItems.dropped({on: 'A', carried: some('B')}));

    expect(order).toEqual(['A', 'B', 'C']);
  });

  it('keep their order for text from outside dropped straight after an item’s drag ended', () => {
    const {order} = after(
      threeItems.started({on: 'A'}), threeItems.ended, threeItems.dropped({on: 'C', carried: some('B')}));

    expect(order).toEqual(['A', 'B', 'C']);
  });

  it('keep their order when a drop, while an item is held, carries nothing', () => {
    const {order} = after(threeItems.started({on: 'A'}), threeItems.draggedOver('C'), threeItems.dropped({on: 'C', carried: some('')}));

    expect(order).toEqual(['A', 'B', 'C']);
  });

  it('keep their order when a drop, while an item is held, carries text the list does not hold', () => {
    const {order} = after(threeItems.started({on: 'A'}), threeItems.draggedOver('C'), threeItems.dropped({on: 'C', carried: some('hello')}));

    expect(order).toEqual(['A', 'B', 'C']);
  });

  it('trade a held item with a neighbor once the pointer is past a quarter of the way into it', () => {
    const {order} = after(threeItems.started({on: 'A'}), threeItems.draggedOver('B', {pointerOverNeighbor: pointerAt(121)}));

    expect(order).toEqual(['B', 'A', 'C']);
  });

  it('keep their order while the pointer is no further than a quarter into the neighbor', () => {
    const {order} = after(threeItems.started({on: 'A'}), threeItems.draggedOver('B', {pointerOverNeighbor: pointerAt(120)}));

    expect(order).toEqual(['A', 'B', 'C']);
  });

  it('trade back once the held item is carried past a quarter of the way into its old place', () => {
    const {order} = after(
      threeItems.started({on: 'A'}),
      threeItems.draggedOver('B', {pointerOverNeighbor: pointerAt(121)}),
      threeItems.draggedOver('B', {pointerOverNeighbor: pointerAt(159, 0)}));

    expect(order).toEqual(['A', 'B', 'C']);
  });

  it('keep their order when the pointer comes back only a quarter into a neighbor that is before it', () => {
    const {order} = after(
      threeItems.started({on: 'A'}),
      threeItems.draggedOver('B', {pointerOverNeighbor: pointerAt(121)}),
      threeItems.draggedOver('B', {pointerOverNeighbor: pointerAt(160, 0)}));

    expect(order).toEqual(['B', 'A', 'C']);
  });

  it('keep the trade when a dragover arrives measured from where the neighbor was drawn before it', () => {
    const {order} = after(
      threeItems.started({on: 'A'}),
      threeItems.draggedOver('B', {pointerOverNeighbor: pointerAt(125)}),
      threeItems.draggedOver('B', {pointerOverNeighbor: pointerAt(127)}));

    expect(order).toEqual(['B', 'A', 'C']);
  });

  it('go back to the order the drag started with when the reader cancels the drag', () => {
    const {order} = after(
      threeItems.started({on: 'A'}),
      threeItems.draggedOver('B', {pointerOverNeighbor: pointerAt(121)}),
      threeItems.ended);

    expect(order).toEqual(['A', 'B', 'C']);
  });

  it('keep the trades a drag made when it ends with a drop', () => {
    const {order} = after(
      threeItems.started({on: 'A'}),
      threeItems.draggedOver('B', {pointerOverNeighbor: pointerAt(121)}),
      threeItems.dropped({on: 'A', carried: nothing()}),
      threeItems.ended);

    expect(order).toEqual(['B', 'A', 'C']);
  });

  it('keep their order when a dragover measures nothing', () => {
    const {order} = after(threeItems.started({on: 'A'}), threeItems.draggedOver('B'));

    expect(order).toEqual(['A', 'B', 'C']);
  });

  it('keep their order under the pointer of a drag from outside the list', () => {
    const {order} = after(threeItems.draggedOver('B', {pointerOverNeighbor: pointerAt(170)}));

    expect(order).toEqual(['A', 'B', 'C']);
  });

  it('remember what dragover read from the payload', () => {
    const {readDuringTheDrag} = after(threeItems.started({on: 'A'}), threeItems.draggedOver('B', {readDuringTheDrag: 'A'}));

    expect(readDuringTheDrag).toBe('A');
  });

  it('remember that dragover read nothing from the payload', () => {
    const {readDuringTheDrag} = after(threeItems.started({on: 'A'}), threeItems.draggedOver('B', {readDuringTheDrag: ''}));

    expect(readDuringTheDrag).toBe('');
  });

  it('still remember what dragover read once the item is dropped and the drag ends', () => {
    const {readDuringTheDrag} = after(
      threeItems.started({on: 'A'}),
      threeItems.draggedOver('C', {readDuringTheDrag: ''}),
      threeItems.dropped({on: 'C', carried: some('A')}),
      threeItems.ended);

    expect(readDuringTheDrag).toBe('');
  });

  it('forget what an earlier drag read once a new drag starts', () => {
    const {readDuringTheDrag} = after(
      threeItems.started({on: 'A'}),
      threeItems.draggedOver('B', {readDuringTheDrag: 'A'}),
      threeItems.ended,
      threeItems.started({on: 'B'}));

    expect(readDuringTheDrag).toBeUndefined();
  });

  it('should leave the lifted item faded once the picture is taken', () => {
    const {sent} = after(threeItems.started({on: 'A'}), threeItems.pictureTaken);

    expect(eventsSent.itemPictured(sent).orNull()).toBe('A');
  });

  it('should fade nothing when the picture comes after the drop', () => {
    const {sent} = after(
      threeItems.started({on: 'A'}), threeItems.draggedOver('C'), threeItems.dropped({on: 'C', carried: some('A')}), threeItems.ended,
      threeItems.pictureTaken);

    expect(eventsSent.itemPictured(sent).orNull()).toBeNull();
  });

  it('should fade nothing on a new lift until its picture is taken, even after a drag that never ended', () => {
    const {sent} = after(threeItems.started({on: 'A'}), threeItems.pictureTaken, threeItems.started({on: 'B'}));

    expect(eventsSent.itemPictured(sent).orNull()).toBeNull();
  });

  it('slide the crossed neighbor from the place the item left, when the list slides', () => {
    const {slideStarts: starts} =
      afterSliding(threeItems.started({on: 'A'}), threeItems.draggedOver('B', {pointerOverNeighbor: pointerAt(121)}));

    expect(slideStarts.underway(starts, 'B').map(({places}) => places).orNull()).toBe(1);
  });

  it('slide nothing when the list jumps', () => {
    const {slideStarts: starts} =
      after(threeItems.started({on: 'A'}), threeItems.draggedOver('B', {pointerOverNeighbor: pointerAt(121)}));

    expect(slideStarts.underway(starts, 'B').orNull()).toBeNull();
  });

  it('slide nothing when the held item is over itself', () => {
    const {slideStarts: starts} =
      afterSliding(threeItems.started({on: 'A'}), threeItems.draggedOver('A', {pointerOverNeighbor: pointerAt(121, 0)}));

    expect(slideStarts.underway(starts, 'A').orNull()).toBeNull();
  });

  it('trade nothing over a neighbor still sliding', () => {
    const {order} = afterSliding(
      threeItems.started({on: 'A'}),
      threeItems.draggedOver('B', {pointerOverNeighbor: pointerAt(121)}),
      threeItems.draggedOver('B', {pointerOverNeighbor: pointerAt(159, 0)}));

    expect(order).toEqual(['B', 'A', 'C']);
  });

  it('trade again over a neighbor once its slide has ended', () => {
    const {order} = afterSliding(
      threeItems.started({on: 'A'}),
      threeItems.draggedOver('B', {pointerOverNeighbor: pointerAt(121)}),
      threeItems.slid({on: 'B'}),
      threeItems.draggedOver('B', {pointerOverNeighbor: pointerAt(159, 0)}));

    expect(order).toEqual(['A', 'B', 'C']);
  });

  it('never trade past an item still sliding', () => {
    const {order} = afterSliding(
      threeItems.started({on: 'B'}),
      threeItems.draggedOver('C', {pointerOverNeighbor: pointerAt(121, 2)}),
      threeItems.draggedOver('A', {pointerOverNeighbor: pointerAt(159, 0)}));

    expect(order).toEqual(['A', 'C', 'B']);
  });

  it('slide every item the held one is flicked past', () => {
    const {slideStarts: starts} =
      afterSliding(threeItems.started({on: 'A'}), threeItems.draggedOver('C', {pointerOverNeighbor: pointerAt(121, 2)}));

    expect(['B', 'C'].map(item => slideStarts.underway(starts, item).map(({places}) => places).orNull()))
      .toEqual([1, 1]);
  });

  it('trade nothing while the held item itself is still sliding', () => {
    const {order} = afterSliding(
      threeItems.started({on: 'A'}),
      threeItems.draggedOver('B', {pointerOverNeighbor: pointerAt(121)}),
      threeItems.dropped({on: 'A', carried: nothing()}),
      threeItems.ended,
      threeItems.started({on: 'B'}),
      threeItems.draggedOver('A', {pointerOverNeighbor: pointerAt(121, 1)}));

    expect(order).toEqual(['B', 'A', 'C']);
  });

  it('drop the slides a drag started when it ends without a drop and the order goes back', () => {
    const {slideStarts: starts} = afterSliding(
      threeItems.started({on: 'A'}),
      threeItems.draggedOver('B', {pointerOverNeighbor: pointerAt(121)}),
      threeItems.ended);

    expect(slideStarts.underway(starts, 'B').orNull()).toBeNull();
  });

  it('slide every item a drop moved from its old place, two places for an item that moved two', () => {
    const {slideStarts: starts} = afterSliding(threeItems.started({on: 'A'}), threeItems.dropped({on: 'C', carried: some('A')}));

    expect(['B', 'C', 'A'].map(item => slideStarts.underway(starts, item).map(({places}) => places).orNull()))
      .toEqual([1, 1, -2]);
  });

  it('slide nothing a drop moved when the list jumps', () => {
    const {slideStarts: starts} = after(threeItems.started({on: 'A'}), threeItems.dropped({on: 'C', carried: some('A')}));

    expect(['A', 'B', 'C'].map(item => slideStarts.underway(starts, item).orNull())).toEqual([null, null, null]);
  });

  it('slide nothing when a drop moves nothing', () => {
    const {slideStarts: starts} = afterSliding(threeItems.started({on: 'A'}), threeItems.dropped({on: 'C', carried: nothing()}));

    expect(['A', 'B', 'C'].map(item => slideStarts.underway(starts, item).orNull())).toEqual([null, null, null]);
  });

  it('keep the slides a drag started when it ends on a drop', () => {
    const {slideStarts: starts} = afterSliding(
      threeItems.started({on: 'A'}),
      threeItems.draggedOver('B', {pointerOverNeighbor: pointerAt(121)}),
      threeItems.dropped({on: 'A', carried: nothing()}),
      threeItems.ended);

    expect(slideStarts.underway(starts, 'B').map(({places}) => places).orNull()).toBe(1);
  });
});

describe('a list that moves the item on the drop, reading during the drag', () => {
  it('should move the item it holds, even when the payload names another', () => {
    const lifted = after(threeItems.started({on: 'A'}), threeItems.draggedOver('C'));
    const carried = atTheDrop.carried('moves on the drop, reading during the drag', {readPayload: () => 'B', sent: lifted.sent});

    expect(threeItems.next(lifted, threeItems.dropped({on: 'C', carried})).order).toEqual(['B', 'C', 'A']);
  });
});
