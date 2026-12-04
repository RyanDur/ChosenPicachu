import {maybe} from '@ryandur/sand';
import {Trade} from './coinbase';
import {Measures, cells} from './cells';
import {Tally, tradeTotals} from './trade-totals';
import {recentTrades} from './recent-trades';

type Held = {
  readonly history: readonly Trade[];
  readonly streamed: readonly Trade[];
  readonly agedOut: Tally;
};

type Shown = Held & {
  readonly markedRowsLastShown: readonly Measures[];
  readonly historySettledSinceLastDelivery: boolean;
};

const rows = ({history, streamed, agedOut}: Held): readonly Measures[] =>
  tradeTotals.perLookback(recentTrades.hydrated(history, streamed), agedOut).map(cells.from);

const markedAgainstLastShown = (shown: Shown): readonly Measures[] => rows(shown).map((now, at) =>
  maybe(shown.markedRowsLastShown[at]).map(was => cells.markedAgainst(was, now)).orElse(now));

const rowsComparedAgainst = (shown: Shown): readonly Measures[] =>
  shown.historySettledSinceLastDelivery ? cells.waiting : shown.markedRowsLastShown;

const markedAgainstWhatTheLiveTableShowed = (shown: Shown): readonly Measures[] =>
  markedAgainstLastShown({...shown, markedRowsLastShown: rowsComparedAgainst(shown)});

export const heldTrades = {
  none: {history: [], streamed: [], agedOut: tradeTotals.noTally} satisfies Held,
  rows,
  markedAgainstLastShown,
  rowsComparedAgainst,
  markedAgainstWhatTheLiveTableShowed
};
