import {not} from '@ryandur/sand';
import {Move} from '../move';
import {Placement} from '../pieces';
import {placement} from './placement';

type QuietCount = {readonly placed: Placement; readonly quiet: number};

const bothSidesFifty = 100;

const isQuiet = (placed: Placement, {from, to}: Move): boolean =>
  not(placement.isPawn(placed, from)) && not(placed.has(to));

const countAfter = ({placed, quiet}: QuietCount, move: Move): QuietCount =>
  ({placed: placement.moved(placed, move), quiet: isQuiet(placed, move) ? quiet + 1 : 0});

const haveRunOut = (moves: readonly Move[]): boolean =>
  moves.reduce(countAfter, {placed: placement.starting, quiet: 0}).quiet >= bothSidesFifty;

export const quietMoves = {haveRunOut};
