import {Square} from '../squares';
import {Placement, Side} from './piece';

export type PieceLetter = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P';

export type PieceProfile = {
  readonly glyph: string;
  readonly letter: PieceLetter;
  readonly reach: (placed: Placement, from: Square, side: Side) => readonly Square[];
  readonly rule: string;
};
