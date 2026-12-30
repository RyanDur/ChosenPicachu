import {RowAndColumn} from '../squares';
import {Movement} from './movement';
import {openSquares} from './openSquares';

const leaps: readonly RowAndColumn[] = [
  {row: -2, column: -1}, {row: -2, column: 1}, {row: -1, column: -2}, {row: -1, column: 2},
  {row: 1, column: -2}, {row: 1, column: 2}, {row: 2, column: -1}, {row: 2, column: 1}
];

export const knight: Movement = {
  reach: (placed, from, side) => openSquares.atDistances(placed, from, side, leaps),
  rule: 'A knight moves two squares one way and one square to the side.'
};
