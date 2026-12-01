import {FC} from 'react';
import './TradePath.css';

type Step = {name: string; says?: string};

const steps: readonly Step[] = [
  {name: '1 · the socket', says: 'a message passes its checks'},
  {name: '2 · an action'},
  {name: '3 · the store'},
  {name: '4 · a read', says: '5 rows worked out from them'},
  {name: '5 · the table'}
];

export const TradePath: FC = () =>
  <ol aria-label="The path of a trade" className="trade-path">
    {steps.map(({name, says}) =>
      <li className="trade-path-step field rounded-corners" key={name}>
        <strong>{name}</strong>
        {says && <p className="trade-path-says caption muted-ink">{says}</p>}
      </li>)}
  </ol>;
