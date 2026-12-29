import {FC} from 'react';
import exchangeSource from '@components/market/exchange.ts?sample';
import {Snippet, carve} from '@components/samples';

export const HistoryCarve: FC = () =>
  <Snippet label="TS" lines={carve.unit(exchangeSource, 'const fetching = recentTrades.load(')}/>;
