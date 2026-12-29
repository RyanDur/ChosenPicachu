import {Result} from '@ryandur/sand';
import {HTTPError} from '@transport';
import {cells, Measures, recentTrades, tradeTotals} from '@components/market';

const taken = (base: string, product: string): Result.Async<readonly Measures[], HTTPError> =>
  recentTrades.load(base, product).map(trades => tradeTotals.perLookback(trades).map(cells.from));

export const marketSnapshot = {waitingRows: cells.waiting, taken};
