import {nothing} from '@ryandur/sand';
import {columnOrder} from '../columnOrder';

describe('the order of the columns that move, as the address holds it', () => {
  test('should read the five columns that move in the order the reader gave them', () => {
    expect(columnOrder.decoder.decode('vwap,trades,buys,sells,volume')).toBe('vwap,trades,buys,sells,volume');
  });

  test('should refuse a list with a column missing', () => {
    expect(columnOrder.decoder.decode('vwap,trades,buys,sells')).toBeNull();
  });

  test('should refuse a list with a column named twice', () => {
    expect(columnOrder.decoder.decode('vwap,trades,buys,sells,sells')).toBeNull();
  });

  test('should refuse a list with a column the table does not have', () => {
    expect(columnOrder.decoder.decode('vwap,trades,buys,sells,price')).toBeNull();
  });

  test('should refuse a list that names a column that never moves', () => {
    expect(columnOrder.decoder.decode('lookback,vwap,trades,buys,sells,volume')).toBeNull();
  });
});

describe('the table’s columns and the order the address holds', () => {
  test('should seat the reader’s order between the columns that never move', () => {
    expect(columnOrder.readKnown('vwap,trades,buys,sells,volume'))
      .toEqual(['lookback', 'vwap', 'trades', 'buys', 'sells', 'volume', 'change']);
  });

  test('should seat the default order when the address holds none', () => {
    expect(columnOrder.seatedFrom(nothing())).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
  });

  test('should seat the order a search holds among its other choices', () => {
    expect(columnOrder.readFrom('?demos-world=vanilla&demos-columns=vwap,trades,buys,sells,volume'))
      .toEqual(['lookback', 'vwap', 'trades', 'buys', 'sells', 'volume', 'change']);
  });

  test('should seat the default order when a search holds none', () => {
    expect(columnOrder.readFrom('?demos-world=vanilla'))
      .toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
  });

  test('should seat the default order when a search holds an order the address refuses', () => {
    expect(columnOrder.readFrom('?demos-columns=vwap,vwap,buys,sells,volume'))
      .toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
  });

  test('should write the columns that move in the table’s order, leaving out the ends', () => {
    expect(columnOrder.writtenFrom(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']))
      .toBe('buys,trades,sells,volume,vwap');
  });
});
