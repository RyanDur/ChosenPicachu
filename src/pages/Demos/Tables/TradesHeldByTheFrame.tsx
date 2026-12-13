import {FC, PropsWithChildren} from 'react';
import {frameHeard, useFramedTableTold} from './Frame';
import {tradesHeld} from './tradesHeld';
import {TheTradesHeld} from './theTradesHeld';

export const TradesHeldByTheFrame: FC<PropsWithChildren> = ({children}) =>
  <TheTradesHeld value={frameHeard.tradesIn(useFramedTableTold().heard).orElse(tradesHeld.noneYet)}>
    {children}
  </TheTradesHeld>;
