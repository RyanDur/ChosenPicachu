import {FC} from 'react';
import {nothing} from '@ryandur/sand';
import {tradePathSaid} from '../Builds';
import {tradePathNameLook} from './tradePathNameLook';
import {tradePathSaysLook} from './tradePathSaysLook';
import {tradePathStepLook} from './tradePathStepLook';
import './TradePath.css';

const steps = [
  {name: tradePathSaid.steps.socket, says: tradePathSaid.socket},
  {name: tradePathSaid.steps.action, says: tradePathSaid.action(nothing())},
  {name: tradePathSaid.steps.store, says: tradePathSaid.store(0)},
  {name: tradePathSaid.steps.read, says: tradePathSaid.read},
  {name: tradePathSaid.steps.table, says: tradePathSaid.table(0)}
];

export const TradePathBeforeTheFirstTrade: FC = () =>
  <section className="trade-path-drawing">
    <ol aria-label="The path of a trade" className="trade-path">
      {steps.map(({name, says}) =>
        <li className={tradePathStepLook} key={name}>
          <strong className={tradePathNameLook}>{name}</strong>
          <p className={tradePathSaysLook}>{says}</p>
        </li>)}
    </ol>
  </section>;
