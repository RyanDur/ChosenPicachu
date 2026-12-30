import {marketReads, MarketState} from '@components/market';
import {marketRefusal} from '../../marketRefusal';

const feedStopped = 'The feed stopped. Reload to try again.';

const said = (state: MarketState): string => {
  if (marketReads.feedStatus(state) === 'failed') return feedStopped;
  return marketReads.historyStatus(state) === 'refused' ? marketRefusal : '';
};

export const marketTrouble = {said};
