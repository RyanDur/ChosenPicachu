import {FC} from 'react';
import {nothing} from '@ryandur/sand';
import {tradePathSaid} from '../Builds';
import {tradePathLook} from './tradePathLook';
import './TradePath.css';

const steps = [
  {name: tradePathSaid.steps.socket, says: 'a message passes its checks'},
  {name: tradePathSaid.steps.action, says: tradePathSaid.action(nothing())},
  {name: tradePathSaid.steps.store, says: tradePathSaid.store(0)},
  {name: tradePathSaid.steps.read, says: tradePathSaid.read},
  {name: tradePathSaid.steps.table, says: tradePathSaid.table(0)}
];

export const TradePathBeforeTheFirstTrade: FC = () =>
  <section className="trade-path-drawing">
    <ol aria-label="The path of a trade" className="trade-path">
      {steps.map(({name, says}) =>
        <li className={tradePathLook.step} key={name}>
          <strong className={tradePathLook.name}>{name}</strong>
          <p className={tradePathLook.says}>{says}</p>
        </li>)}
    </ol>
  </section>;
