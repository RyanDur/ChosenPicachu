import {FC} from 'react';
import {marketReads} from '@pages/Demos/Market';
import {useMarketRead} from '@pages/Demos/Market/Trading';
import {tradePathSaid} from '../Builds';
import './TradePath.css';

type Step = {name: string; says: string};

export const TradePath: FC = () => {
  const steps: readonly Step[] = [
    {name: tradePathSaid.steps.socket, says: 'a message passes its checks'},
    {name: tradePathSaid.steps.action, says: tradePathSaid.action(useMarketRead(marketReads.lastDelivery))},
    {name: tradePathSaid.steps.store, says: tradePathSaid.store(useMarketRead(marketReads.tradesInTheHour))},
    {name: tradePathSaid.steps.read, says: tradePathSaid.read},
    {name: tradePathSaid.steps.table, says: tradePathSaid.table(useMarketRead(marketReads.cellsWritten))}
  ];
  return <section className="trade-path-drawing">
    <ol aria-label="The path of a trade" className="trade-path">
      {steps.map(({name, says}) =>
        <li className="trade-path-step card hairline-edged rounded-corners" key={name}>
          <strong className="caption uppercase muted-ink">{name}</strong>
          <p className="trade-path-says caption">{says}</p>
        </li>)}
    </ol>
  </section>;
};
