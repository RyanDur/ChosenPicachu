import {FC} from 'react';
import exchangeSource from '@pages/Demos/Market/exchange.ts?sample';
import frameBatchSource from '@pages/Demos/Market/frameBatch.ts?sample';
import {carve, lines, Snippet} from '@pages/Demos/Recipe';

const theTradesArrive = 'dispatch(marketActions.tradesArrived({trades}));';
const theCandlesFail = 'dispatch(marketActions.candlesRefused({period}));';

export const ExchangeCarve: FC = () => <Snippet label="TS" lines={[
  ...carve.between(frameBatchSource, theTradesArrive, theTradesArrive),
  lines.aside('// …'),
  ...carve.between(exchangeSource, `.onFailure(cause => {\n        ${theCandlesFail}`, theCandlesFail)
]}/>;
