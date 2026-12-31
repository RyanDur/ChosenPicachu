import {not} from '@ryandur/sand';
import {Square} from '../squares';
import {Board, board} from '../pieces';
import {Castle, castles} from './castles';
import {Move} from '../move';

const neverMoved = (placed: Board, moves: readonly Move[], square: Square): boolean =>
  not(board.isEmpty(placed, square)) && moves.every(({to}) => to !== square);

const holds = (placed: Board, moves: readonly Move[], {king, rook}: Castle): boolean =>
  neverMoved(placed, moves, king.from) && neverMoved(placed, moves, rook.from);

const heldBy = (placed: Board, moves: readonly Move[]): readonly Castle[] =>
  castles.all.filter(castle => holds(placed, moves, castle));

export const castlingRights = {holds, heldBy};
