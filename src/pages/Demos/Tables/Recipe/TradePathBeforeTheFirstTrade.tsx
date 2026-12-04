import {FC} from 'react';
import {beforeTheFirstTrade, MarketContext} from '@pages/Demos/Market/Trading';
import {TradePath} from './TradePath';

export const TradePathBeforeTheFirstTrade: FC = () =>
  <MarketContext.Provider value={beforeTheFirstTrade}>
    <TradePath/>
  </MarketContext.Provider>;
