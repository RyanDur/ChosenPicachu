import {useEffect, useState} from 'react';
import {not} from '@ryandur/sand';
import {useHydration} from '@components';
import {errorPhrases} from '@transport';
import {unions} from '@components/unions';
import {FeedSettings, exchange, FeedTrouble} from '../exchange';
import {marketActions} from '../marketActions';
import {MarketStore, marketStore} from '../marketStore';
import type {Paints} from '../paints';

export type TradingNeeds = {
  readonly feed: FeedSettings;
  readonly paints: Paints;
  readonly now: () => number;
  readonly onTrouble: (sentence: string) => void;
};

const said = (feedTrouble: FeedTrouble): string => unions.caseOf(feedTrouble, {
  handshakeRefused: (): string => 'the live feed refused the handshake',
  hungUp: (): string => 'the live feed hung up mid-stream',
  historyRefused: ({cause}): string => errorPhrases.with('the trade history')(cause),
  candlesRefused: ({cause}): string => errorPhrases.with('the candle history')(cause)
});

export const useExchange = (needs: TradingNeeds): MarketStore => {
  const [store] = useState(() =>
    marketStore(exchange({...needs, onTrouble: feedTrouble => needs.onTrouble(said(feedTrouble))})));

  // a trade that arrives while React takes the page over makes it start that draw again
  const hydrated = useHydration();
  useEffect(() => {
    if (not(hydrated)) return undefined;
    store.dispatch(marketActions.feedRequested());
    return () => store.dispatch(marketActions.feedReleased());
  }, [store, hydrated]);

  return store;
};
