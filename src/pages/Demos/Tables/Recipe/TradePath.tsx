import {FC} from 'react';
import {has} from '@ryandur/sand';
import './TradePath.css';

type Step = {name: string; says?: string};

type TradePathProps = {
  action?: string;
};

const stepsWith = (action?: string): readonly Step[] => [
  {name: '1 · the socket', says: 'a message passes its checks'},
  {name: '2 · an action', says: action},
  {name: '3 · the store'},
  {name: '4 · a read', says: '5 rows worked out from them'},
  {name: '5 · the table'}
];

export const TradePath: FC<TradePathProps> = ({action}) =>
  <figure className="trade-path-drawing">
    <ol aria-label="The path of a trade" className="trade-path">
      {stepsWith(action).map(({name, says}) =>
        <li className="trade-path-step card hairline-edged rounded-corners" key={name}>
          <strong className="caption uppercase muted-ink">{name}</strong>
          {has(says) && <p className="trade-path-says caption">{says}</p>}
        </li>)}
    </ol>
  </figure>;
