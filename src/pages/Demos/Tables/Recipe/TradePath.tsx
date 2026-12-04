import {FC} from 'react';
import {marketReads} from '@pages/Demos/Market';
import {useMarketRead} from '@pages/Demos/Market/Trading';
import {tradePathSaid} from '../Builds';
import {tradePathLook} from './tradePathLook';
import './TradePath.css';

export const TradePath: FC = () => {
  const steps = [
    {name: tradePathSaid.steps.socket, says: 'a message passes its checks'},
    {name: tradePathSaid.steps.action, says: tradePathSaid.action(useMarketRead(marketReads.lastDelivery))},
    {name: tradePathSaid.steps.store, says: tradePathSaid.store(useMarketRead(marketReads.tradesInTheHour))},
    {name: tradePathSaid.steps.read, says: tradePathSaid.read},
    {name: tradePathSaid.steps.table, says: tradePathSaid.table(useMarketRead(marketReads.cellsWritten))}
  ];
  return <section className="trade-path-drawing">
    <ol aria-label="The path of a trade" className="trade-path">
      {steps.map(({name, says}) =>
        <li className={tradePathLook.step} key={name}>
          <strong className={tradePathLook.name}>{name}</strong>
          <p className={tradePathLook.says}>{says}</p>
        </li>)}
    </ol>
  </section>;
};
