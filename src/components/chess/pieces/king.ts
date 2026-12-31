import {squares} from '../squares';
import {openSquares} from './openSquares';
import {PieceProfile} from './pieceProfile';
import {ways} from './ways';

const stepDistances = ways.all.map(way => squares.wayDistances[way]);

export const king: PieceProfile = {
  glyph: '♚',
  letter: 'K',
  reach: (placed, from, side) => openSquares.atDistances(placed, from, side, stepDistances),
  rule: 'A king moves one square in any direction.'
};
