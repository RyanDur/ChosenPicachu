import {Square} from '../squares';
import {Placement, Side} from './piece';

export type Movement = {
  readonly reach: (placed: Placement, from: Square, side: Side) => readonly Square[];
  readonly rule: string;
};
