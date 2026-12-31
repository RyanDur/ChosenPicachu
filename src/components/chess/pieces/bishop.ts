import {openSquares} from './openSquares';
import {PieceProfile} from './pieceProfile';
import {ways} from './ways';

export const bishop: PieceProfile = {
  glyph: '♝',
  letter: 'B',
  reach: (placed, from, side) => openSquares.alongWays(placed, from, side, ways.diagonal),
  rule: 'A bishop moves along a diagonal, and stops at the first piece in its way.'
};
