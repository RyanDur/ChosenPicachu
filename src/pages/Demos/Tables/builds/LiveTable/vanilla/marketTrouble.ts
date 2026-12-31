import {HistoryStatus, LiveTradesState, marketReads, MarketState} from '@components/market';
import {marketRefusal} from '../../marketRefusal';

const feedTrouble: Readonly<Record<LiveTradesState['status'], string>> = {
  connecting: '',
  streaming: '',
  failed: 'The feed stopped. Reload to try again.'
};

const pastTrouble: Readonly<Record<HistoryStatus, string>> = {
  unasked: '',
  waiting: '',
  arrived: '',
  refused: marketRefusal
};

const said = (state: MarketState): string =>
  feedTrouble[marketReads.feedStatus(state)] || pastTrouble[marketReads.historyStatus(state)];

export const marketTrouble = {said};
