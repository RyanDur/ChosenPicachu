import {FC, PropsWithChildren} from 'react';
import {useMarketRead} from '@components/market/Trading';
import {tradesHeld} from './tradesHeld';
import {TheTradesHeld} from './theTradesHeld';

export const TradesHeldByTheStore: FC<PropsWithChildren> = ({children}) =>
  <TheTradesHeld value={useMarketRead(tradesHeld.of)}>{children}</TheTradesHeld>;
