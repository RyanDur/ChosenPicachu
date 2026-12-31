import {openSquares} from './openSquares';
import {PieceProfile} from './pieceProfile';
import {ways} from './ways';

export const rook: PieceProfile = {
  glyph: '♜',
  letter: 'R',
  reach: (placed, from, side) => openSquares.alongWays(placed, from, side, ways.straight),
  rule: 'A rook moves along its row or its column, and stops at the first piece in its way.'
};
