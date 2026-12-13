import {FC, PropsWithChildren} from 'react';
import {useMarketRead} from '@pages/Demos/Market/Trading';
import {tradesHeld} from './tradesHeld';
import {TheTradesHeld} from './theTradesHeld';

export const TradesHeldByTheStore: FC<PropsWithChildren> = ({children}) =>
  <TheTradesHeld value={useMarketRead(tradesHeld.of)}>{children}</TheTradesHeld>;
