import {FC} from 'react';
import {tradePathSaid} from './tradePathSaid';
import {useTradesHeld} from '../../useTradesHeld';
import './TradePath.css';

export const TradePath: FC = () =>
  <section className="trade-path-drawing">
    <ol aria-label="The path of a trade" className="trade-path">
      {tradePathSaid.of(useTradesHeld()).map(({name, says}) =>
        <li className="trade-path-step edged-card" key={name}>
          <strong className="kicker">{name}</strong>
          <p className="trade-path-says caption">{says}</p>
        </li>)}
    </ol>
  </section>;
