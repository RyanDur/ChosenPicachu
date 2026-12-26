import {describe, expect, it} from 'vitest';
import {measures} from '../measures';

const order = ['trades', 'vwap'];

const measuredHeaders = () => {
  const sizes = measures.store();
  sizes.dispatch(measures.ofHeader({column: 'trades', size: {width: 300, padded: 20, borders: 2}}));
  sizes.dispatch(measures.ofHeader({column: 'vwap', size: {width: 100, padded: 20, borders: 2}}));
  return sizes;
};

describe('the measures of a table', () => {
  it('shares the table among its headers by their widths', () => {
    expect(measures.widths(measuredHeaders().state, order)).toEqual({trades: 75, vwap: 25});
  });

  it('floors a column at its buttons and borders when they are wider than its padding and name', () => {
    const sizes = measuredHeaders();
    sizes.dispatch(measures.ofControl({column: 'trades', control: 'sort', width: 30}));
    sizes.dispatch(measures.ofControl({column: 'trades', control: 'resize', width: 16}));

    expect(measures.floors(sizes.state, order).trades).toBe(12);
  });

  it('floors a column at its name and padding when they are wider than its buttons', () => {
    const sizes = measuredHeaders();
    sizes.dispatch(measures.ofControl({column: 'trades', control: 'resize', width: 16}));
    sizes.dispatch(measures.ofName({column: 'trades', width: 59}));

    expect(measures.floors(sizes.state, order).trades).toBe(20);
  });

  it('takes a button measured again in place of its old width', () => {
    const sizes = measuredHeaders();
    sizes.dispatch(measures.ofControl({column: 'trades', control: 'sort', width: 30}));
    sizes.dispatch(measures.ofControl({column: 'trades', control: 'resize', width: 16}));
    sizes.dispatch(measures.ofControl({column: 'trades', control: 'sort', width: 82}));

    expect(measures.floors(sizes.state, order).trades).toBe(25);
  });

  it('gives no floor to a column whose header has not reported its size', () => {
    const sizes = measures.store();
    sizes.dispatch(measures.ofHeader({column: 'trades', size: {width: 300, padded: 20, borders: 2}}));

    expect(measures.floors(sizes.state, order).vwap).toBe(0);
  });
});
