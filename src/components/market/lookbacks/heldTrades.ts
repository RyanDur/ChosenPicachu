import {maybe} from '@ryandur/sand';
import {Trade} from '../coinbase';
import {Measures, cells} from './cells';
import {Tally, tradeTotals} from './tradeTotals';
import {recentTrades} from '../recentTrades';

type HeldTrades = {
  readonly history: readonly Trade[];
  readonly streamed: readonly Trade[];
  readonly agedOut: Tally;
};

type LiveTableTrades = HeldTrades & {
  readonly markedRowsLastShown: readonly Measures[];
  readonly historySettledSinceLastDelivery: boolean;
};

const rows = ({history, streamed, agedOut}: HeldTrades): readonly Measures[] =>
  tradeTotals.perLookback(recentTrades.hydrated(history, streamed), agedOut).map(cells.from);

const markedAgainstLastShown = (shown: LiveTableTrades): readonly Measures[] => rows(shown).map((now, at) =>
  maybe(shown.markedRowsLastShown[at]).map(was => cells.markedAgainst(was, now)).orElse(now));

const rowsComparedAgainst = (shown: LiveTableTrades): readonly Measures[] =>
  shown.historySettledSinceLastDelivery ? cells.waiting : shown.markedRowsLastShown;

const markedAgainstWhatTheLiveTableShowed = (shown: LiveTableTrades): readonly Measures[] =>
  markedAgainstLastShown({...shown, markedRowsLastShown: rowsComparedAgainst(shown)});

export const heldTrades = {
  none: {history: [], streamed: [], agedOut: tradeTotals.noTally} satisfies HeldTrades,
  rows,
  markedAgainstLastShown,
  rowsComparedAgainst,
  markedAgainstWhatTheLiveTableShowed
};
