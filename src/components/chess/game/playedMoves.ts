import {maybe, Maybe} from '@ryandur/sand';
import {Move} from '../move';
import {Board, Side} from '../pieces';
import {placement, Standing} from '../rules';

const boardAfter = (moves: readonly Move[]): Board => moves.reduce(placement.moved, placement.starting);

const boardBeforeLast = (moves: readonly Move[]): Board => boardAfter(moves.slice(0, -1));

const turn = (moves: readonly Move[]): Side => moves.length % 2 === 0 ? 'white' : 'black';

const standing = (moves: readonly Move[]): Standing => ({placed: boardAfter(moves), moves, turn: turn(moves)});

const last = (moves: readonly Move[]): Maybe<Move> => maybe(moves[moves.length - 1]);

export const playedMoves = {board: boardAfter, boardBeforeLast, turn, standing, last};
