import {Square} from '../squares';
import {Placement} from '../pieces';
import {Castle, castles} from './castles';
import {Move} from '../move';

const neverMoved = (placed: Placement, moves: readonly Move[], square: Square): boolean =>
  placed.has(square) && moves.every(({to}) => to !== square);

const holds = (placed: Placement, moves: readonly Move[], {king, rook}: Castle): boolean =>
  neverMoved(placed, moves, king.from) && neverMoved(placed, moves, rook.from);

const heldBy = (placed: Placement, moves: readonly Move[]): readonly Castle[] =>
  castles.all.filter(castle => holds(placed, moves, castle));

export const castlingRights = {holds, heldBy};
