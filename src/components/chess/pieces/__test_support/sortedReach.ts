import {Square} from '../../squares';
import {Placement} from '../piece';
import {pieces} from '../pieces';

export const sortedReach = (placed: Placement, from: Square): readonly Square[] =>
  [...pieces.reach(placed, from)].sort();
