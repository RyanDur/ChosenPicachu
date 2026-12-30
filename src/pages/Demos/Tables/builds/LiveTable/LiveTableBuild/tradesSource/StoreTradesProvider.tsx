import {FC, PropsWithChildren} from 'react';
import {useMarketRead} from '@components/market/Trading';
import {tradesHeld} from '../../../../tradesHeld';
import {TradesHeldContext} from './tradesHeldContext';

export const StoreTradesProvider: FC<PropsWithChildren> = ({children}) =>
  <TradesHeldContext value={useMarketRead(tradesHeld.of)}>{children}</TradesHeldContext>;
