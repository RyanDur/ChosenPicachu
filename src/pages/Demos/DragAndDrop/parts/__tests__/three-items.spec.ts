import {Happened, threeItems} from '../three-items';

const after = (moves: boolean, ...happenings: Happened[]) =>
  happenings.reduce(threeItems.next(moves), threeItems.untouched);

describe('the three items', () => {
  it('move an item lifted from the list to where it lands', () => {
    const {order} = after(true,
      threeItems.started('A'), threeItems.over('C'), threeItems.dropped('C', 'A'));

    expect(order).toEqual(['B', 'C', 'A']);
  });

  it('move an item lifted from lower in the list up to where it lands', () => {
    const {order} = after(true,
      threeItems.started('C'), threeItems.over('A'), threeItems.dropped('A', 'C'));

    expect(order).toEqual(['C', 'A', 'B']);
  });

  it('keep their order when the list does not move a drop', () => {
    const {order} = after(false,
      threeItems.started('A'), threeItems.over('C'), threeItems.dropped('C', 'A'));

    expect(order).toEqual(['A', 'B', 'C']);
  });

  it('keep their order for text that names an item but was dragged from outside the list', () => {
    const {order} = after(true, threeItems.over('A'), threeItems.dropped('A', 'B'));

    expect(order).toEqual(['A', 'B', 'C']);
  });

  it('keep their order for text from outside dropped straight after an item’s drag ended', () => {
    const {order} = after(true,
      threeItems.started('A'), threeItems.ended, threeItems.dropped('C', 'B'));

    expect(order).toEqual(['A', 'B', 'C']);
  });

  it('keep their order when a drop, while an item is held, carries nothing', () => {
    const {order} = after(true, threeItems.started('A'), threeItems.over('C'), threeItems.dropped('C', ''));

    expect(order).toEqual(['A', 'B', 'C']);
  });

  it('keep their order when a drop, while an item is held, carries text the list does not hold', () => {
    const {order} = after(true, threeItems.started('A'), threeItems.over('C'), threeItems.dropped('C', 'hello'));

    expect(order).toEqual(['A', 'B', 'C']);
  });
});
