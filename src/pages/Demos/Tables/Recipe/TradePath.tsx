import {FC} from 'react';
import {tradePathSaid} from '../Builds';
import {useTradesHeld} from '../useTradesHeld';
import {tradePathNameLook} from './tradePathNameLook';
import {tradePathSaysLook} from './tradePathSaysLook';
import {tradePathStepLook} from './tradePathStepLook';
import './TradePath.css';

export const TradePath: FC = () =>
  <section className="trade-path-drawing">
    <ol aria-label="The path of a trade" className="trade-path">
      {tradePathSaid.of(useTradesHeld()).map(({name, says}) =>
        <li className={tradePathStepLook} key={name}>
          <strong className={tradePathNameLook}>{name}</strong>
          <p className={tradePathSaysLook}>{says}</p>
        </li>)}
    </ol>
  </section>;
