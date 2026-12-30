import {FC, PropsWithChildren} from 'react';
import {useMarketRead} from '@components/market/Trading';
import {tradesFacts} from '../../../../tradesFacts';
import {TradesFactsContext} from './tradesFactsContext';

export const StoreTradesProvider: FC<PropsWithChildren> = ({children}) =>
  <TradesFactsContext value={useMarketRead(tradesFacts.of)}>{children}</TradesFactsContext>;
