import {FC} from 'react';
import {Maybe} from '@ryandur/sand';
import {DeliveryOnThePath, tradePathSaid} from '../Builds';
import {tradePathNameLook} from './tradePathNameLook';
import {tradePathSaysLook} from './tradePathSaysLook';
import {tradePathStepLook} from './tradePathStepLook';
import './TradePath.css';

type TradePathStepsProps = {
  lastDelivery: Maybe<DeliveryOnThePath>;
  tradesInTheHour: number;
  cellsWritten: number;
};

export const TradePathSteps: FC<TradePathStepsProps> = ({lastDelivery, tradesInTheHour, cellsWritten}) => {
  const steps = [
    {name: tradePathSaid.steps.socket, says: tradePathSaid.socket},
    {name: tradePathSaid.steps.action, says: tradePathSaid.action(lastDelivery)},
    {name: tradePathSaid.steps.store, says: tradePathSaid.store(tradesInTheHour)},
    {name: tradePathSaid.steps.read, says: tradePathSaid.read},
    {name: tradePathSaid.steps.table, says: tradePathSaid.table(cellsWritten)}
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
