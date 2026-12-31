import {Square} from '../squares';
import {Placement, Side} from './piece';

export type PieceProfile = {
  readonly glyph: string;
  readonly letter: string;
  readonly reach: (placed: Placement, from: Square, side: Side) => readonly Square[];
  readonly rule: string;
};
