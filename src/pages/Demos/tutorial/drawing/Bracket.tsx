import {FC} from 'react';
import {At} from './geometry';

const reach = 10;

const cornersOf = (from: At, to: At): At[] =>
  [from, {x: from.x + reach, y: from.y}, {x: to.x + reach, y: to.y}, to];

export const Bracket: FC<{from: At; to: At}> = ({from, to}) =>
  <polyline className="bracket hollow drawn" points={cornersOf(from, to).map(({x, y}) => `${x},${y}`).join(' ')}/>;
