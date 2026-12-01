import {Trade} from './coinbase';
import {Measures, cells} from './cells';
import {Tally, tradeTotals} from './trade-totals';
import {recentTrades} from './recent-trades';

type Held = {
  readonly history: readonly Trade[];
  readonly streamed: readonly Trade[];
  readonly agedOut: Tally;
};

export const holdings = {
  nothing: {history: [], streamed: [], agedOut: tradeTotals.noTally} satisfies Held,
  rows: ({history, streamed, agedOut}: Held): readonly Measures[] =>
    tradeTotals.perLookback(recentTrades.hydrated(history, streamed), agedOut).map(cells.from)
};
