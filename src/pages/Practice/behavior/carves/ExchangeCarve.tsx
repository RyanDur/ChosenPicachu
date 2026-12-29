import {FC} from 'react';
import exchangeSource from '@components/market/exchange.ts?sample';
import frameBatchSource from '@components/market/frameBatch.ts?sample';
import {carve, lines, Snippet} from '@components/samples';

const theTradesArrive = 'dispatch(marketActions.tradesArrived({trades}));';
const theCandlesFail = 'dispatch(marketActions.candlesRefused({period}));';

export const ExchangeCarve: FC = () => <Snippet label="TS" lines={[
  ...carve.between(frameBatchSource, theTradesArrive, theTradesArrive),
  lines.aside('// …'),
  ...carve.between(exchangeSource, `.onFailure(cause => {\n        ${theCandlesFail}`, theCandlesFail)
]}/>;
