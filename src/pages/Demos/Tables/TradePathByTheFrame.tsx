import {FC} from 'react';
import {maybe} from '@ryandur/sand';
import {frameHeard, useFramedTableTold} from './Frame';
import {TradePathSteps} from './Recipe';
import {tradesHeld} from './tradesHeld';

export const TradePathByTheFrame: FC = () => {
  const {delivered, held, changed} = frameHeard.tradesIn(useFramedTableTold().heard).orElse(tradesHeld.noneYet);
  return <TradePathSteps lastDelivery={maybe(delivered)} tradesInTheHour={held} cellsWritten={changed}/>;
};
