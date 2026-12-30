import {Movement} from './movement';
import {openSquares} from './openSquares';
import {ways} from './ways';

export const rook: Movement = {
  reach: (placed, from, side) => openSquares.alongWays(placed, from, side, ways.straight),
  rule: 'A rook moves along its row or its column, and stops at the first piece in its way.'
};
