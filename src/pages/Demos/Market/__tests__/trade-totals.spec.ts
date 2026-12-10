import {tradeTotals} from '@pages/Demos/Market/trade-totals';
import {Trade} from '../coinbase';

const trade = (overrides: Partial<Trade>): Trade =>
  ({id: 1, price: 65000, tradedAt: 1700000000000, size: 1, takerSide: 'buy', ...overrides});

describe('the trade totals per lookback', () => {
  test('should count a trade a buyer took as a buy', () => {
    const [thisMinute] = tradeTotals.perLookback([
      trade({id: 1, takerSide: 'buy'}),
      trade({id: 2, takerSide: 'buy'}),
      trade({id: 3, takerSide: 'sell'})
    ]);

    expect([thisMinute.buys, thisMinute.sells]).toEqual([2, 1]);
  });

  test('should leave a trade more than a minute older than the newest out of this minute, and keep it in the last 5 minutes', () => {
    const [thisMinute, lastFiveMinutes] = tradeTotals.perLookback([
      trade({id: 1, tradedAt: 1700000000000}),
      trade({id: 2, tradedAt: 1700000060001})
    ]);

    expect([thisMinute.trades, lastFiveMinutes.trades]).toEqual([1, 2]);
  });

  test('should leave a trade exactly a minute older than the newest out of this minute', () => {
    const [thisMinute] = tradeTotals.perLookback([
      trade({id: 1, tradedAt: 1700000000000}),
      trade({id: 2, tradedAt: 1700000060000})
    ]);

    expect(thisMinute.trades).toBe(1);
  });
});
