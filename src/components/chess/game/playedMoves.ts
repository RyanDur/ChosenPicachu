import {maybe, Maybe} from '@ryandur/sand';
import {Move} from '../move';
import {Board, Side} from '../pieces';
import {placement, Standing} from '../rules';

const placementAfter = (moves: readonly Move[]): Board => moves.reduce(placement.moved, placement.starting);

const placementBeforeLast = (moves: readonly Move[]): Board => placementAfter(moves.slice(0, -1));

const turn = (moves: readonly Move[]): Side => moves.length % 2 === 0 ? 'white' : 'black';

const standing = (moves: readonly Move[]): Standing => ({placed: placementAfter(moves), moves, turn: turn(moves)});

const last = (moves: readonly Move[]): Maybe<Move> => maybe(moves[moves.length - 1]);

export const playedMoves = {placement: placementAfter, placementBeforeLast, turn, standing, last};
