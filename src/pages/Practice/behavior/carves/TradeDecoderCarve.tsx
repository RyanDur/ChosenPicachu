import {FC} from 'react';
import coinbaseSource from '@components/market/coinbase.ts?sample';
import {Snippet, lines, carve} from '@components/samples';

export const TradeDecoderCarve: FC = () => <Snippet label="TS" lines={[
  ...carve.unit(coinbaseSource, 'const tradeFields'), lines.blank,
  ...carve.unit(coinbaseSource, 'const MatchDecoder')
]}/>;
