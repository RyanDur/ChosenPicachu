import {Happened, threeItems} from '../three-items';

const after = (moves: boolean, ...happenings: Happened[]) =>
  happenings.reduce(threeItems.next(moves), threeItems.untouched);

describe('the three items', () => {
  it('move an item lifted from the list to where it lands', () => {
    const {order} = after(true,
      {type: 'started', on: 'A'}, {type: 'over', on: 'C'}, {type: 'dropped', on: 'C', carried: 'A'});

    expect(order).toEqual(['B', 'C', 'A']);
  });

  it('move an item lifted from lower in the list up to where it lands', () => {
    const {order} = after(true,
      {type: 'started', on: 'C'}, {type: 'over', on: 'A'}, {type: 'dropped', on: 'A', carried: 'C'});

    expect(order).toEqual(['C', 'A', 'B']);
  });

  it('keep their order when the list does not move a drop', () => {
    const {order} = after(false,
      {type: 'started', on: 'A'}, {type: 'over', on: 'C'}, {type: 'dropped', on: 'C', carried: 'A'});

    expect(order).toEqual(['A', 'B', 'C']);
  });

  it('keep their order for text that names an item but was dragged from outside the list', () => {
    const {order} = after(true, {type: 'over', on: 'A'}, {type: 'dropped', on: 'A', carried: 'B'});

    expect(order).toEqual(['A', 'B', 'C']);
  });

  it('keep their order for text from outside dropped straight after an item’s drag ended', () => {
    const {order} = after(true,
      {type: 'started', on: 'A'}, {type: 'ended'}, {type: 'dropped', on: 'C', carried: 'B'});

    expect(order).toEqual(['A', 'B', 'C']);
  });
});
