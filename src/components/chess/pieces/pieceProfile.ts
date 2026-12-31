import {Square} from '../squares';
import {Board} from './board';
import {Side} from './piece';

export type PieceLetter = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P';

export type PieceProfile = {
  readonly glyph: string;
  readonly letter: PieceLetter;
  readonly reach: (placed: Board, from: Square, side: Side) => readonly Square[];
  readonly rule: string;
};
