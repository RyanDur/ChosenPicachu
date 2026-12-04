import {FC} from 'react';
import {tradePathSaid} from '../Builds';
import './TradePath.css';

type Sayings = {action: string; store: string; table: string};

type Step = {name: string; says: string};

export const TradePathDrawing: FC<Sayings> = ({action, store, table}) => {
  const steps: readonly Step[] = [
    {name: tradePathSaid.steps.socket, says: 'a message passes its checks'},
    {name: tradePathSaid.steps.action, says: action},
    {name: tradePathSaid.steps.store, says: store},
    {name: tradePathSaid.steps.read, says: tradePathSaid.read},
    {name: tradePathSaid.steps.table, says: table}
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
