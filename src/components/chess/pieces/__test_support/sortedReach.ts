import {Square} from '../../squares';
import {Board} from '../board';
import {pieces} from '../pieces';

export const sortedReach = (placed: Board, from: Square): readonly Square[] =>
  [...pieces.reach(placed, from)].sort();
