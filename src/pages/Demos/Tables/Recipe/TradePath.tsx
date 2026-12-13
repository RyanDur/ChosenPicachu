import {FC} from 'react';
import {maybe} from '@ryandur/sand';
import {tradePathSaid} from '../Builds';
import {useTradesHeld} from '../useTradesHeld';
import {tradePathNameLook} from './tradePathNameLook';
import {tradePathSaysLook} from './tradePathSaysLook';
import {tradePathStepLook} from './tradePathStepLook';
import './TradePath.css';

export const TradePath: FC = () => {
  const {delivered, held, changed} = useTradesHeld();
  const steps = [
    {name: tradePathSaid.steps.socket, says: tradePathSaid.socket},
    {name: tradePathSaid.steps.action, says: tradePathSaid.action(maybe(delivered))},
    {name: tradePathSaid.steps.store, says: tradePathSaid.store(held)},
    {name: tradePathSaid.steps.read, says: tradePathSaid.read},
    {name: tradePathSaid.steps.table, says: tradePathSaid.table(changed)}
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
