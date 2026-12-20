import {useEffect, useState} from 'react';
import {not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {bannerChange, useBannerDispatch} from '@banners';
import {useEnvironment} from '@environment';
import {usePagePaints} from '@page';
import {trouble} from '@transport';
import {unions} from '@components/unions';
import {exchange, FeedTrouble} from '../exchange';
import {marketActions} from '../marketActions';
import {MarketStore, marketStore} from '../marketStore';

const said = (feedTrouble: FeedTrouble): string => unions.caseOf(feedTrouble, 'type', {
  handshakeRefused: (): string => 'the live feed refused the handshake',
  hungUp: (): string => 'the live feed hung up mid-stream',
  historyRefused: ({cause}): string => trouble.with('the trade history')(cause),
  candlesRefused: ({cause}): string => trouble.with('the candle history')(cause)
});

export const useExchange = (): MarketStore => {
  const environment = useEnvironment();
  const paints = usePagePaints();
  const dispatchBanner = useBannerDispatch();
  const [store] = useState(() =>
    marketStore(exchange(environment, paints, trouble => dispatchBanner(bannerChange.raised(said(trouble))))));

  // a trade that arrives while React takes the page over makes it start that draw again
  const hydrated = useHydrated();
  useEffect(() => {
    if (not(hydrated)) return undefined;
    store.dispatch(marketActions.feedRequested());
    return () => store.dispatch(marketActions.feedReleased());
  }, [store, hydrated]);

  return store;
};
