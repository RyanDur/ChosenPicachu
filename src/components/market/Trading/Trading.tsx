import {FC, PropsWithChildren, useSyncExternalStore} from 'react';
import {TradingNeeds, useExchange} from './useExchange';
import {MarketContext} from './marketContext';
import {marketSlice} from '../marketSlice';

type TradingProps = PropsWithChildren<{readonly needs: TradingNeeds}>;

export const Trading: FC<TradingProps> = ({needs, children}) => {
  const store = useExchange(needs);
  const state = useSyncExternalStore(store.subscribe, () => store.state, () => marketSlice.initial);

  return <MarketContext.Provider value={{state, dispatch: store.dispatch}}>
    {children}
  </MarketContext.Provider>;
};
