import {nothing, some} from '@ryandur/sand';
import {arrangements, Sort} from '@components/DragSortableTable/model';
import {orderedBy} from '../orderedBy';

describe('the measure the rows are ordered by, as the address holds it', () => {
  test('should read a measure and its direction', () => {
    expect(orderedBy.decoder.decode('volume,descending')).toBe('volume,descending');
  });

  test('should refuse a measure the table does not have', () => {
    expect(orderedBy.decoder.decode('price,descending')).toBeNull();
  });

  test('should refuse the lookback, which has no menu to order by', () => {
    expect(orderedBy.decoder.decode('lookback,ascending')).toBeNull();
  });

  test('should refuse a direction the menu does not offer', () => {
    expect(orderedBy.decoder.decode('volume,reset')).toBeNull();
  });

  test('should refuse a measure without its direction', () => {
    expect(orderedBy.decoder.decode('volume')).toBeNull();
  });

  test('should refuse a measure and direction with anything written after them', () => {
    expect(orderedBy.decoder.decode('volume,descending,')).toBeNull();
  });
});

describe('the ordering a search holds', () => {
  test('should give the measure and direction a search holds among its other choices', () => {
    expect(orderedBy.readFrom('?demos-world=vanilla&demos-ordered=volume,descending').orNull())
      .toEqual({column: 'volume', direction: 'descending'});
  });

  test('should give no ordering when a search holds none', () => {
    expect(orderedBy.readFrom('?demos-world=vanilla').orNull()).toBeNull();
  });

  test('should give no ordering when a search holds one the address refuses', () => {
    expect(orderedBy.readFrom('?demos-ordered=lookback,descending').orNull()).toBeNull();
  });

  test('should write a measure and its direction', () => {
    expect(orderedBy.writtenFrom({column: 'vwap', direction: 'ascending'})).toBe('vwap,ascending');
  });
});

describe('what an ordering asks of the table', () => {
  const ordered: Sort = {column: 'trades', direction: 'ascending'};
  const arranged = arrangements.of(['lookback', 'trades', 'volume']);

  test('should order the rows by the measure the ordering names', () => {
    expect(orderedBy.given(some<Sort>({column: 'volume', direction: 'descending'}))
      .map(asked => arrangements.reducer(arranged, asked).sort).orNull())
      .toEqual({column: 'volume', direction: 'descending'});
  });

  test('should end the ordering showing when there is none to give', () => {
    expect(orderedBy.given(nothing(), ordered)
      .map(asked => arrangements.reducer({...arranged, sort: ordered}, asked).sort).orNull())
      .toBeUndefined();
  });

  test('should ask nothing when there is no ordering to give and none showing', () => {
    expect(orderedBy.given(nothing()).orNull()).toBeNull();
  });
});
