import {some} from '@ryandur/sand';
import type {Trade} from '@pages/Demos/Market';
import {actionSaid} from '../action-said';

const bought = (size: number): Trade => ({id: 1, price: 50000, tradedAt: 1700000000000, size, takerSide: 'buy'});

describe('the action a delivery is said as', () => {
  it('writes a tiny size out in full', () => {
    expect(actionSaid.of(some({tradeCount: 1, newest: bought(0.00000047)}))).toBe('tradesArrived: a buy of 0.00000047 BTC');
  });

  it('rounds a long size as the charts do', () => {
    expect(actionSaid.of(some({tradeCount: 1, newest: bought(0.01234567)}))).toBe('tradesArrived: a buy of 0.0123 BTC');
  });
});
