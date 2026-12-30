import {nothing, some} from '@ryandur/sand';
import {arrangements, Sort} from '@components/DragSortableTable/model';
import {columnSort} from '../columnSort';

describe('the measure the rows are ordered by, as the address holds it', () => {
  test('should read a measure and its direction', () => {
    expect(columnSort.decoder.decode('volume,descending')).toBe('volume,descending');
  });

  test('should refuse a measure the table does not have', () => {
    expect(columnSort.decoder.decode('price,descending')).toBeNull();
  });

  test('should refuse the lookback, which has no menu to order by', () => {
    expect(columnSort.decoder.decode('lookback,ascending')).toBeNull();
  });

  test('should refuse a direction the menu does not offer', () => {
    expect(columnSort.decoder.decode('volume,reset')).toBeNull();
  });

  test('should refuse a measure without its direction', () => {
    expect(columnSort.decoder.decode('volume')).toBeNull();
  });

  test('should refuse a measure and direction with anything written after them', () => {
    expect(columnSort.decoder.decode('volume,descending,')).toBeNull();
  });
});

describe('the ordering a search holds', () => {
  test('should give the measure and direction a search holds among its other choices', () => {
    expect(columnSort.readFrom('?demos-world=vanilla&demos-ordered=volume,descending').orNull())
      .toEqual({column: 'volume', direction: 'descending'});
  });

  test('should give no ordering when a search holds none', () => {
    expect(columnSort.readFrom('?demos-world=vanilla').orNull()).toBeNull();
  });

  test('should give no ordering when a search holds one the address refuses', () => {
    expect(columnSort.readFrom('?demos-ordered=lookback,descending').orNull()).toBeNull();
  });

  test('should write a measure and its direction', () => {
    expect(columnSort.writtenFrom({column: 'vwap', direction: 'ascending'})).toBe('vwap,ascending');
  });
});

describe('what an ordering asks of the table', () => {
  const ordered: Sort = {column: 'trades', direction: 'ascending'};
  const arranged = arrangements.of(['lookback', 'trades', 'volume']);

  test('should order the rows by the measure the ordering names', () => {
    expect(columnSort.given(some<Sort>({column: 'volume', direction: 'descending'}))
      .map(asked => arrangements.reducer(arranged, asked).sort).orNull())
      .toEqual({column: 'volume', direction: 'descending'});
  });

  test('should end the ordering showing when there is none to give', () => {
    expect(columnSort.given(nothing(), ordered)
      .map(asked => arrangements.reducer({...arranged, sort: ordered}, asked).sort).orNull())
      .toBeUndefined();
  });

  test('should ask nothing when there is no ordering to give and none showing', () => {
    expect(columnSort.given(nothing()).orNull()).toBeNull();
  });
});
