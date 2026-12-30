import {FC} from 'react';
import {tradePathSteps} from './tradePathSteps';
import {useTradesReport} from '../tradesSource';
import './TradePath.css';

export const TradePath: FC = () =>
  <section className="trade-path-drawing">
    <ol aria-label="The path of a trade" className="trade-path">
      {tradePathSteps.of(useTradesReport()).map(({name, says}) =>
        <li className="trade-path-step edged-card" key={name}>
          <strong className="kicker">{name}</strong>
          <p className="trade-path-says caption">{says}</p>
        </li>)}
    </ol>
  </section>;
