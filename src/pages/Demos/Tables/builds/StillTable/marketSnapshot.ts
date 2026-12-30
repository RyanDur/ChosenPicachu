import {Result} from '@ryandur/sand';
import {HTTPError} from '@transport';
import {recentTrades} from '@components/market';
import {cells, Measures, tradeTotals} from '@components/market/lookbacks';

const taken = (base: string, product: string): Result.Async<readonly Measures[], HTTPError> =>
  recentTrades.load(base, product).map(trades => tradeTotals.perLookback(trades).map(cells.from));

export const marketSnapshot = {waitingRows: cells.waiting, taken};
