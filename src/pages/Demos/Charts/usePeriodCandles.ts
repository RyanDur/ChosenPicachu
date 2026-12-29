import {useEffect} from 'react';
import {useHydration} from '@components';
import {Period, PeriodHistory, marketActions, marketReads} from '@components/market';
import {useMarketDispatch, useMarketRead} from '@components/market/Trading';

export const usePeriodCandles = (period: Period): PeriodHistory => {
  const dispatch = useMarketDispatch();
  const hydrated = useHydration();

  useEffect(() => {
    if (hydrated) dispatch(marketActions.candlesAsked({period}));
  }, [hydrated, dispatch, period]);

  return useMarketRead(marketReads.periodHistoryOf(period));
};
