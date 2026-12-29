import {FC} from 'react';
import recentTradesSource from '@components/market/recentTrades.ts?sample';
import {Snippet, carve} from '@components/samples';

export const RecentTradesCarve: FC = () => <Snippet label="TS" lines={carve.unit(recentTradesSource, 'const load')}/>;
