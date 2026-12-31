import {not} from '@ryandur/sand';
import {Rank, RowAndColumn, Square, squares, Way} from '../squares';
import {Board, board} from './board';
import {openSquares} from './openSquares';
import {Side} from './piece';
import {PieceProfile} from './pieceProfile';

const forward: Readonly<Record<Side, Way>> = {white: 'right', black: 'left'};

const startingRanks: Readonly<Record<Side, Rank>> = {white: 2, black: 7};

const lastRanks: Readonly<Record<Side, Rank>> = {white: 8, black: 1};

const promotions = ['queen', 'rook', 'bishop', 'knight'] as const;

export type Promoted = typeof promotions[number];

const startingRank = (side: Side): Rank => startingRanks[side];

const promotesOn = (side: Side, square: Square): boolean => squares.onRank(lastRanks[side]).includes(square);

const longestStep = (side: Side, from: Square): number => squares.onRank(startingRank(side)).includes(from) ? 2 : 1;

const squaresAhead = (placed: Board, from: Square, side: Side): readonly Square[] =>
  openSquares.alongWays(placed, from, side, [forward[side]])
    .slice(0, longestStep(side, from))
    .filter(square => board.isEmpty(placed, square));

const forwardDiagonals = (side: Side): readonly RowAndColumn[] => {
  const {column} = squares.wayDistances[forward[side]];
  return [{row: -1, column}, {row: 1, column}];
};

const squaresToTake = (placed: Board, from: Square, side: Side): readonly Square[] =>
  openSquares.atDistances(placed, from, side, forwardDiagonals(side))
    .filter(square => not(board.isEmpty(placed, square)));

const profile: PieceProfile = {
  glyph: '♟\uFE0E',
  letter: 'P',
  reach: (placed, from, side) => [...squaresAhead(placed, from, side), ...squaresToTake(placed, from, side)],
  rule: 'A pawn moves forward one square, or two from its starting square, when the way is empty.'
    + ' It takes one square forward on a diagonal.'
};

export const pawn = {...profile, startingRank, promotions, promotesOn};
