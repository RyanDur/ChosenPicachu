import {FC} from 'react';
import exchangeSource from '@components/market/exchange.ts?sample';
import frameBatchSource from '@components/market/frameBatch.ts?sample';
import {carve, lines, Snippet} from '@components/samples';

const tradesArrivedLine = 'dispatch(marketActions.tradesArrived({trades}));';
const candlesRefusedLine = 'dispatch(marketActions.candlesRefused({period}));';

export const ExchangeCarve: FC = () => <Snippet label="TS" lines={[
  ...carve.between(frameBatchSource, tradesArrivedLine, tradesArrivedLine),
  lines.aside('// …'),
  ...carve.between(exchangeSource, `.onFailure(cause => {\n        ${candlesRefusedLine}`, candlesRefusedLine)
]}/>;
