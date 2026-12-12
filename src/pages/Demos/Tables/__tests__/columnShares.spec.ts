import {columnShares} from '../columnShares';

const given = 'lookback:30.4,trades:10.1,buys:10.1,sells:10.1,volume:13,vwap:11,change:15.3';

const sumOf = (shares: Readonly<Record<string, number>>): number =>
  Object.values(shares).reduce((sum, share) => sum + share, 0);

describe('the shares of the columns, as the address holds them', () => {
  test('should read a share for each of the seven columns', () => {
    expect(columnShares.decoder.decode(given)).toBe(given);
  });

  test('should refuse a list with a column missing', () => {
    expect(columnShares.decoder.decode('lookback:30.4,trades:10.1,buys:10.1,sells:10.1,volume:13,vwap:26.3'))
      .toBeNull();
  });

  test('should refuse a list with a column named twice', () => {
    expect(columnShares.decoder.decode('lookback:30.4,trades:10.1,buys:10.1,sells:10.1,volume:13,vwap:11,vwap:15.3'))
      .toBeNull();
  });

  test('should refuse a list with a column the table does not have', () => {
    expect(columnShares.decoder.decode('lookback:30.4,trades:10.1,buys:10.1,sells:10.1,volume:13,vwap:11,price:15.3'))
      .toBeNull();
  });

  test('should refuse a share that is not a number', () => {
    expect(columnShares.decoder.decode('lookback:wide,trades:10.1,buys:10.1,sells:10.1,volume:13,vwap:11,change:45.7'))
      .toBeNull();
  });

  test('should refuse a share of nothing', () => {
    expect(columnShares.decoder.decode('lookback:0,trades:10.1,buys:10.1,sells:10.1,volume:13,vwap:41.4,change:15.3'))
      .toBeNull();
  });

  test('should refuse shares that do not make up the table', () => {
    expect(columnShares.decoder.decode('lookback:40.4,trades:10.1,buys:10.1,sells:10.1,volume:13,vwap:11,change:15.3'))
      .toBeNull();
  });
});

describe('the table’s shares and the shares the address holds', () => {
  test('should give each column the share the search names, among its other choices', () => {
    expect(columnShares.readFrom(`?demos-world=vanilla&demos-shares=${given}`).orElse({}))
      .toEqual({lookback: 30.4, trades: 10.1, buys: 10.1, sells: 10.1, volume: 13, vwap: 11, change: 15.3});
  });

  test('should make the shares a search names fill the table, though each was written to a tenth', () => {
    const written = 'lookback:30.4,trades:10.1,buys:10.1,sells:10.1,volume:13.1,vwap:11.1,change:15.4';

    expect(sumOf(columnShares.readFrom(`?demos-shares=${written}`).orElse({}))).toBeCloseTo(100, 10);
  });

  test('should give no shares when a search holds none', () => {
    expect(columnShares.readFrom('?demos-world=vanilla').isNothing).toBe(true);
  });

  test('should give no shares when a search holds shares the address refuses', () => {
    expect(columnShares.readFrom('?demos-shares=lookback:30.4,trades:10.1').isNothing).toBe(true);
  });

  test('should write each column’s share to a tenth, in the table’s first order', () => {
    expect(columnShares.writtenFrom({
      vwap: 11.04, lookback: 30.36, trades: 10.07, buys: 10.07, sells: 10.07, volume: 13.01, change: 15.38
    })).toBe('lookback:30.4,trades:10.1,buys:10.1,sells:10.1,volume:13,vwap:11,change:15.4');
  });
});
