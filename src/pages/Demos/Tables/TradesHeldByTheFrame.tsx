import {FC, PropsWithChildren} from 'react';
import {frameHeard, useFramedTableTold} from './Frame';
import {TheTradesHeld} from './theTradesHeld';

export const TradesHeldByTheFrame: FC<PropsWithChildren> = ({children}) =>
  <TheTradesHeld value={frameHeard.tradesIn(useFramedTableTold().heard)}>
    {children}
  </TheTradesHeld>;
