import {FC} from 'react';
import {Point} from './geometry';

const reach = 10;

const cornersOf = (from: Point, to: Point): Point[] =>
  [from, {x: from.x + reach, y: from.y}, {x: to.x + reach, y: to.y}, to];

export const Bracket: FC<{from: Point; to: Point}> = ({from, to}) =>
  <polyline className="bracket hollow drawn" points={cornersOf(from, to).map(({x, y}) => `${x},${y}`).join(' ')}/>;
