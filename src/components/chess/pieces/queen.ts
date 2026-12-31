import {openSquares} from './openSquares';
import {PieceProfile} from './pieceProfile';
import {ways} from './ways';

export const queen: PieceProfile = {
  glyph: '♛',
  letter: 'Q',
  reach: (placed, from, side) => openSquares.alongWays(placed, from, side, ways.all),
  rule: 'A queen moves along a row, a column or a diagonal, and stops at the first piece in its way.'
};
