import {coinbase} from '../coinbase';

const matchWith = (fields: Record<string, string>): string => JSON.stringify({
  type: 'match', trade_id: 1, price: '65000.00', size: '0.5', side: 'buy', time: '2026-11-08T12:00:00Z', ...fields
});

const match = (side: string): string => matchWith({side});

describe('a match from Coinbase', () => {
  test('should be a buyer’s trade when Coinbase marks it sell, since the waiting order sold', () => {
    expect(coinbase.decodeTrade(match('sell')).map(trade => trade.takerSide).orNull()).toBe('buy');
  });

  test('should be a seller’s trade when Coinbase marks it buy, since the waiting order bought', () => {
    expect(coinbase.decodeTrade(match('buy')).map(trade => trade.takerSide).orNull()).toBe('sell');
  });
});

describe('a match whose numbers are blank', () => {
  test('should be refused when its price is empty, though Number reads empty text as 0', () => {
    expect(coinbase.decodeTrade(matchWith({price: ''})).isNothing).toBe(true);
  });

  test('should be refused when its size is only spaces, though Number reads them as 0', () => {
    expect(coinbase.decodeTrade(matchWith({size: '  '})).isNothing).toBe(true);
  });

  test('should be refused when its price is too large, though Number reads it as Infinity', () => {
    expect(coinbase.decodeTrade(matchWith({price: '1e400'})).isNothing).toBe(true);
  });
});
