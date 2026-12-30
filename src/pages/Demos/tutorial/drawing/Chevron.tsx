import {FC} from 'react';
import {Point} from './geometry';

export const Chevron: FC<Point & {turn: number}> = ({x, y, turn}) =>
  <polyline className="chevron hollow drawn" points="-10,-10 10,-10 10,10" transform={`translate(${x} ${y}) rotate(${turn})`}/>;
