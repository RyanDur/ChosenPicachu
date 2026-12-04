import {FC} from 'react';
import {marketReads} from '@pages/Demos/Market';
import {useMarketRead} from '@pages/Demos/Market/Trading';
import {tradePathSaid} from '../Builds';
import {TradePathDrawing} from './TradePathDrawing';

export const TradePath: FC = () => <TradePathDrawing
  action={tradePathSaid.action(useMarketRead(marketReads.lastDelivery))}
  store={tradePathSaid.store(useMarketRead(marketReads.tradesInTheHour))}
  table={tradePathSaid.table(useMarketRead(marketReads.cellsWritten))}/>;
