import {FC} from 'react';
import {marketReads} from '@pages/Demos/Market';
import {useMarketRead} from '@pages/Demos/Market/Trading';
import {tradePathSaid} from '../Builds';
import './TradePath.css';

type Step = {name: string; says: string};

export const TradePath: FC = () => {
  const steps: readonly Step[] = [
    {name: '1 · the socket', says: 'a message passes its checks'},
    {name: '2 · an action', says: tradePathSaid.action(useMarketRead(marketReads.lastDelivery))},
    {name: '3 · the store', says: tradePathSaid.store(useMarketRead(marketReads.tradesInTheHour))},
    {name: '4 · a read', says: '5 rows worked out from them'},
    {name: '5 · the table', says: tradePathSaid.table(useMarketRead(marketReads.cellsWritten))}
  ];
  return <figure className="trade-path-drawing">
    <ol aria-label="The path of a trade" className="trade-path">
      {steps.map(({name, says}) =>
        <li className="trade-path-step card hairline-edged rounded-corners" key={name}>
          <strong className="caption uppercase muted-ink">{name}</strong>
          <p className="trade-path-says caption">{says}</p>
        </li>)}
    </ol>
  </figure>;
};
