import {Result} from '@ryandur/sand';
import {HTTPError} from '@transport';
import {cells, Measure, Measures, recentTrades, tradeTotals} from '../../../Market';

const waiting: Measure = {display: '—'};

const waitingRows: readonly Measures[] = tradeTotals.lookbacks.map(({lookback, name}) => ({
  lookback: {display: name, key: lookback},
  trades: waiting,
  buys: waiting,
  sells: waiting,
  volume: waiting,
  vwap: waiting,
  change: waiting
}));

const taken = (base: string, product: string): Result.Async<readonly Measures[], HTTPError> =>
  recentTrades.load(base, product).map(trades => tradeTotals.perLookback(trades).map(cells.from));

export const marketSnapshot = {waitingRows, taken};
