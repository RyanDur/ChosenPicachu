import {FC} from 'react';
import {marketReads} from '@pages/Demos/Market';
import {useMarketRead} from '@pages/Demos/Market/Trading';
import {tradePathSaid} from '../Builds';
import {tradePathNameLook} from './tradePathNameLook';
import {tradePathSaysLook} from './tradePathSaysLook';
import {tradePathStepLook} from './tradePathStepLook';
import './TradePath.css';

export const TradePath: FC = () => {
  const steps = [
    {name: tradePathSaid.steps.socket, says: tradePathSaid.socket},
    {name: tradePathSaid.steps.action, says: tradePathSaid.action(useMarketRead(marketReads.lastDelivery))},
    {name: tradePathSaid.steps.store, says: tradePathSaid.store(useMarketRead(marketReads.tradesInTheHour))},
    {name: tradePathSaid.steps.read, says: tradePathSaid.read},
    {name: tradePathSaid.steps.table, says: tradePathSaid.table(useMarketRead(marketReads.cellsWritten))}
  ];
  return <section className="trade-path-drawing">
    <ol aria-label="The path of a trade" className="trade-path">
      {steps.map(({name, says}) =>
        <li className={tradePathStepLook} key={name}>
          <strong className={tradePathNameLook}>{name}</strong>
          <p className={tradePathSaysLook}>{says}</p>
        </li>)}
    </ol>
  </section>;
};
