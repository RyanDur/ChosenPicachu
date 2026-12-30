import {Movement} from './movement';
import {openSquares} from './openSquares';
import {ways} from './ways';

export const bishop: Movement = {
  reach: (placed, from, side) => openSquares.alongWays(placed, from, side, ways.diagonal),
  rule: 'A bishop moves along a diagonal, and stops at the first piece in its way.'
};
