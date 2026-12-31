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
  it('gives each column the width its header reported last', () => {
    const sizes = measuredHeaders();
    sizes.dispatch(measures.ofHeader({column: 'vwap', size: {width: 140, padded: 20, borders: 2}}));

    expect(measures.columnWidths(sizes.state, order)).toEqual({trades: 300, vwap: 140});
  });

  it('gives each row the height it reported, in the order the rows stand', () => {
    const sizes = measures.store();
    sizes.dispatch(measures.ofRowHeader({column: 'lookback', row: 'minute', paddingBefore: 14, height: 40}));
    sizes.dispatch(measures.ofRowHeader({column: 'lookback', row: 'session', paddingBefore: 14, height: 56}));

    expect(Object.entries(measures.rowHeights(sizes.state, ['session', 'minute']))).toEqual([['session', 56], ['minute', 40]]);
  });

  it('gives a row that has not reported no height', () => {
    expect(measures.rowHeights(measures.none, ['minute'])).toEqual({minute: 0});
  });

  it('keeps where the table stood when it was last pressed', () => {
    const sizes = measuredHeaders();
    sizes.dispatch(measures.ofTable({box: {left: 20, top: 300, width: 400, height: 80}}));
    sizes.dispatch(measures.ofTable({box: {left: -60, top: 100, width: 400, height: 80}}));

    expect(sizes.state.table).toEqual({left: -60, top: 100, width: 400, height: 80});
  });

  it('surveys the table’s box together with the sizes its headers and rows reported', () => {
    const sizes = measuredHeaders();
    sizes.dispatch(measures.ofRowHeader({column: 'trades', row: 'minute', paddingBefore: 14, height: 40}));
    const box = {left: -60, top: 100, width: 400, height: 80};

    expect(measures.surveyed(box, sizes.state, order, ['minute'])).toEqual({
      left: -60, top: 100, width: 400, height: 80, columnWidths: {trades: 300, vwap: 100}, rowHeights: {minute: 40}
    });
  });

  it('shares the table among its headers by their widths', () => {
    expect(measures.sharesAndFloors(measuredHeaders().state, order).map(({widths}) => widths).orNull())
      .toEqual({trades: 75, vwap: 25});
  });

  it('floors a column at its buttons and borders when they are wider than its padding', () => {
    const sizes = measuredHeaders();
    sizes.dispatch(measures.ofControl({column: 'trades', control: 'sort', width: 30}));
    sizes.dispatch(measures.ofControl({column: 'trades', control: 'resize', width: 16}));

    expect(measures.floorsOrNone(sizes.state, order).trades).toBe(12);
  });

  it('floors a column at its padding when that is wider than its buttons', () => {
    const sizes = measuredHeaders();
    sizes.dispatch(measures.ofControl({column: 'trades', control: 'resize', width: 16}));

    expect(measures.floorsOrNone(sizes.state, order).trades).toBe(5);
  });

  it('floors a column at its row grip, the padding before it and the borders when they are wider than the buttons in the header', () => {
    const sizes = measuredHeaders();
    sizes.dispatch(measures.ofControl({column: 'trades', control: 'resize', width: 16}));
    sizes.dispatch(measures.ofRowHeader({column: 'trades', row: 'minute', paddingBefore: 14, height: 40}));
    sizes.dispatch(measures.ofRowGrip({column: 'trades', width: 44}));

    expect(measures.floorsOrNone(sizes.state, order).trades).toBe(15);
  });

  it('floors a column at its buttons when they need more room than its row grip, and never at the two together', () => {
    const sizes = measuredHeaders();
    sizes.dispatch(measures.ofControl({column: 'trades', control: 'resize', width: 46}));
    sizes.dispatch(measures.ofRowGrip({column: 'trades', width: 30}));

    expect(measures.floorsOrNone(sizes.state, order).trades).toBe(12);
  });

  it('takes a button measured again in place of its old width', () => {
    const sizes = measuredHeaders();
    sizes.dispatch(measures.ofControl({column: 'trades', control: 'sort', width: 30}));
    sizes.dispatch(measures.ofControl({column: 'trades', control: 'resize', width: 16}));
    sizes.dispatch(measures.ofControl({column: 'trades', control: 'sort', width: 82}));

    expect(measures.floorsOrNone(sizes.state, order).trades).toBe(25);
  });

  it('gives no shares or floors while a header has not reported its size', () => {
    const sizes = measures.store();
    sizes.dispatch(measures.ofHeader({column: 'trades', size: {width: 300, padded: 20, borders: 2}}));

    expect(measures.sharesAndFloors(sizes.state, order).orNull()).toBeNull();
  });

  it('gives no column a floor until every header has reported its size', () => {
    const sizes = measures.store();
    sizes.dispatch(measures.ofHeader({column: 'trades', size: {width: 300, padded: 20, borders: 2}}));

    expect(measures.floorsOrNone(sizes.state, order)).toEqual({});
  });

  it('gives no shares and floors while a header reports no width, as every header does when its table is hidden', () => {
    const sizes = measuredHeaders();
    sizes.dispatch(measures.ofHeader({column: 'trades', size: {width: 0, padded: 20, borders: 2}}));

    expect(measures.sharesAndFloors(sizes.state, order).orNull()).toBeNull();
  });
});
