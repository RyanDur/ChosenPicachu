import {describe, expect, it} from 'vitest';
import {measures} from '../measures';

const order = ['trades', 'vwap'];

const measuredHeaders = () => {
  const sizes = measures.store();
  sizes.dispatch(measures.ofHeader({column: 'trades', size: {width: 300, padded: 20, borders: 2}}));
  sizes.dispatch(measures.ofHeader({column: 'vwap', size: {width: 100, padded: 20, borders: 2}}));
  sizes.dispatch(measures.ofName({column: 'trades', width: 0}));
  sizes.dispatch(measures.ofName({column: 'vwap', width: 0}));
  return sizes;
};

describe('the measures of a table', () => {
  it('shares the table among its headers by their widths', () => {
    expect(measures.widths(measuredHeaders().state, order).orNull()).toEqual({trades: 75, vwap: 25});
  });

  it('floors a column at its buttons and borders when they are wider than its padding and name', () => {
    const sizes = measuredHeaders();
    sizes.dispatch(measures.ofControl({column: 'trades', control: 'sort', width: 30}));
    sizes.dispatch(measures.ofControl({column: 'trades', control: 'resize', width: 16}));

    expect(measures.floors(sizes.state, order).map(floors => floors.trades).orNull()).toBe(12);
  });

  it('floors a column at its name and padding when they are wider than its buttons', () => {
    const sizes = measuredHeaders();
    sizes.dispatch(measures.ofControl({column: 'trades', control: 'resize', width: 16}));
    sizes.dispatch(measures.ofName({column: 'trades', width: 59}));

    expect(measures.floors(sizes.state, order).map(floors => floors.trades).orNull()).toBe(20);
  });

  it('takes a button measured again in place of its old width', () => {
    const sizes = measuredHeaders();
    sizes.dispatch(measures.ofControl({column: 'trades', control: 'sort', width: 30}));
    sizes.dispatch(measures.ofControl({column: 'trades', control: 'resize', width: 16}));
    sizes.dispatch(measures.ofControl({column: 'trades', control: 'sort', width: 82}));

    expect(measures.floors(sizes.state, order).map(floors => floors.trades).orNull()).toBe(25);
  });

  it('gives no shares while a header has not reported its size', () => {
    const sizes = measures.store();
    sizes.dispatch(measures.ofHeader({column: 'trades', size: {width: 300, padded: 20, borders: 2}}));
    sizes.dispatch(measures.ofName({column: 'trades', width: 0}));
    sizes.dispatch(measures.ofName({column: 'vwap', width: 0}));

    expect(measures.widths(sizes.state, order).orNull()).toBeNull();
  });

  it('gives no floors while a name has not reported its width', () => {
    const sizes = measures.store();
    sizes.dispatch(measures.ofHeader({column: 'trades', size: {width: 300, padded: 20, borders: 2}}));
    sizes.dispatch(measures.ofHeader({column: 'vwap', size: {width: 100, padded: 20, borders: 2}}));
    sizes.dispatch(measures.ofName({column: 'trades', width: 0}));

    expect(measures.floors(sizes.state, order).orNull()).toBeNull();
  });

  it('gives no shares and floors while a header reports no width, as every header does when its table is hidden', () => {
    const sizes = measuredHeaders();
    sizes.dispatch(measures.ofHeader({column: 'trades', size: {width: 0, padded: 20, borders: 2}}));

    expect(measures.sharesAndFloors(sizes.state, order).orNull()).toBeNull();
  });
});
