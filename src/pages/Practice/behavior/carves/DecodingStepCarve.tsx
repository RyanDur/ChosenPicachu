import {FC} from 'react';
import coinbaseSource from '@components/market/coinbase.ts?sample';
import {Snippet, carve} from '@components/samples';

export const DecodingStepCarve: FC = () => <Snippet label="TS" lines={carve.unit(coinbaseSource, 'const decodeTrade')}/>;
