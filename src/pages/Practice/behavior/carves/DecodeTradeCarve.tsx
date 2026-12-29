import {FC} from 'react';
import coinbaseSource from '@components/market/coinbase.ts?sample';
import {Snippet, carve} from '@pages/Demos/recipe';

export const DecodeTradeCarve: FC = () => <Snippet label="TS" lines={carve.unit(coinbaseSource, 'const decodeTrade')}/>;
