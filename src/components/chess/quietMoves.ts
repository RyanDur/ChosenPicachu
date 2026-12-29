import {not} from '@ryandur/sand';
import {Move} from './move';
import {Placement, placement} from './placement';

type Counted = {readonly placed: Placement; readonly quiet: number};

const bothSidesFifty = 100;

const isQuiet = (placed: Placement, {from, to}: Move): boolean =>
  not(placement.isPawn(placed, from)) && not(placed.has(to));

const counted = ({placed, quiet}: Counted, move: Move): Counted =>
  ({placed: placement.moved(placed, move), quiet: isQuiet(placed, move) ? quiet + 1 : 0});

const haveRunOut = (moves: readonly Move[]): boolean =>
  moves.reduce(counted, {placed: placement.starting, quiet: 0}).quiet >= bothSidesFifty;

export const quietMoves = {haveRunOut};
