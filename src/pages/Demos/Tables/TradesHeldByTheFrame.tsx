import {FC} from 'react';
import {frameHeard, useFramedTableTold} from './Frame';
import {tradesHeld} from './tradesHeld';
import {TradesHeldSaid} from './TradesHeldSaid';

export const TradesHeldByTheFrame: FC = () =>
  <TradesHeldSaid told={frameHeard.tradesIn(useFramedTableTold().heard).orElse(tradesHeld.noneYet)}/>;
