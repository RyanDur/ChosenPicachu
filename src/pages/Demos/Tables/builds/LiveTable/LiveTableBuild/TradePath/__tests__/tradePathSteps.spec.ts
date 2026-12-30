import {some} from '@ryandur/sand';
import type {Trade} from '@components/market';
import {tradePathSteps} from '../tradePathSteps';

const bought = (size: number): Trade => ({id: 1, price: 50000, tradedAt: 1700000000000, size, takerSide: 'buy'});

describe('the action a delivery is said as on the path of a trade', () => {
  it('writes a tiny size out in full', () => {
    expect(tradePathSteps.action(some({tradeCount: 1, newest: bought(0.00000047)}))).toBe('tradesArrived: a buy of 0.00000047 BTC');
  });

  it('rounds a long size as the charts do', () => {
    expect(tradePathSteps.action(some({tradeCount: 1, newest: bought(0.01234567)}))).toBe('tradesArrived: a buy of 0.0123 BTC');
  });
});

describe('the counts on the path of a trade', () => {
  it('writes a batch’s count with a thousands separator, as the page does', () => {
    expect(tradePathSteps.action(some({tradeCount: 1500, newest: bought(0.5)})))
      .toBe('tradesArrived: 1,500 trades, the newest a buy of 0.5 BTC');
  });

  it('writes the hour’s count with a thousands separator, as the page does', () => {
    expect(tradePathSteps.store(8412)).toBe('8,412 trades in the last hour');
  });
});
