import {FC} from 'react';
import {marketReads} from '@pages/Demos/Market';
import {useMarketRead} from '@pages/Demos/Market/Trading';
import {TradePathSteps} from './TradePathSteps';

export const TradePath: FC = () =>
  <TradePathSteps lastDelivery={useMarketRead(marketReads.lastDelivery)}
    tradesInTheHour={useMarketRead(marketReads.tradesInTheHour)}
    cellsWritten={useMarketRead(marketReads.cellsWritten)}/>;
