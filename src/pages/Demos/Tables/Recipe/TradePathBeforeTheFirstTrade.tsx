import {FC} from 'react';
import {nothing} from '@ryandur/sand';
import {tradePathSaid} from '../Builds';
import {TradePathDrawing} from './TradePathDrawing';

export const TradePathBeforeTheFirstTrade: FC = () => <TradePathDrawing
  action={tradePathSaid.action(nothing())}
  store={tradePathSaid.store(0)}
  table={tradePathSaid.table(0)}/>;
