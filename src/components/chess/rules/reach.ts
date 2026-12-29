import {not} from '@ryandur/sand';
import {RowAndColumn, Square, squares, Way} from '../squares';
import {Kind, Piece, Side} from '../pieces';
import {Placement, placement} from './placement';

const alongRowAndColumn: readonly Way[] = ['left', 'right', 'up', 'down'];

const alongDiagonals: readonly Way[] = ['upLeft', 'upRight', 'downLeft', 'downRight'];

const everyWay: readonly Way[] = [...alongRowAndColumn, ...alongDiagonals];

const kingSteps: readonly RowAndColumn[] = everyWay.map(way => squares.wayDistances[way]);

const knightLeaps: readonly RowAndColumn[] = [
  {row: -2, column: -1}, {row: -2, column: 1}, {row: -1, column: -2}, {row: -1, column: 2},
  {row: 1, column: -2}, {row: 1, column: 2}, {row: 2, column: -1}, {row: 2, column: 1}
];

const forwardFor: Readonly<Record<Side, Way>> = {white: 'right', black: 'left'};

const holdsTheOtherSide = (placed: Placement, side: Side, square: Square): boolean =>
  placement.pieceOn(placed, square).map(piece => piece.side !== side).orElse(false);

const mayLandOn = (placed: Placement, side: Side, square: Square): boolean =>
  not(placed.has(square)) || holdsTheOtherSide(placed, side, square);

const isClear = (placed: Placement, passed: readonly Square[]): boolean =>
  passed.every(square => not(placed.has(square)));

const openAlong = (placed: Placement, side: Side, line: readonly Square[]): readonly Square[] =>
  line.filter((square, at) => isClear(placed, line.slice(0, at)) && mayLandOn(placed, side, square));

const openIn = (
  placed: Placement, from: Square, side: Side, ways: readonly Way[]
): readonly Square[] =>
  ways.flatMap(way => openAlong(placed, side, squares.lineFrom(from, way)));

const squaresAt = (from: Square, distances: readonly RowAndColumn[]): readonly Square[] =>
  distances.flatMap((by): readonly Square[] => squares.awayFrom(from, by).map(square => [square]).orElse([]));

const landings = (
  placed: Placement, from: Square, side: Side, distances: readonly RowAndColumn[]
): readonly Square[] =>
  squaresAt(from, distances).filter(square => mayLandOn(placed, side, square));

const stepsForward = (placed: Placement, from: Square, pawn: Piece): readonly Square[] =>
  squares.lineFrom(from, forwardFor[pawn.side])
    .slice(0, placement.startsOn(pawn, from) ? 2 : 1)
    .filter((_square, at, steps) => isClear(placed, steps.slice(0, at + 1)));

const diagonalsForward = (side: Side): readonly RowAndColumn[] => {
  const {column} = squares.wayDistances[forwardFor[side]];
  return [{row: -1, column}, {row: 1, column}];
};

const takesForward = (placed: Placement, from: Square, side: Side): readonly Square[] =>
  squaresAt(from, diagonalsForward(side)).filter(square => holdsTheOtherSide(placed, side, square));

type Reach = (placed: Placement, from: Square, piece: Piece) => readonly Square[];

const reachOf: Readonly<Record<Kind, Reach>> = {
  rook: (placed, from, {side}) => openIn(placed, from, side, alongRowAndColumn),
  bishop: (placed, from, {side}) => openIn(placed, from, side, alongDiagonals),
  queen: (placed, from, {side}) => openIn(placed, from, side, everyWay),
  knight: (placed, from, {side}) => landings(placed, from, side, knightLeaps),
  king: (placed, from, {side}) => landings(placed, from, side, kingSteps),
  pawn: (placed, from, pawn) => [...stepsForward(placed, from, pawn), ...takesForward(placed, from, pawn.side)]
};

const of = (placed: Placement, from: Square): readonly Square[] =>
  placement.pieceOn(placed, from).map(piece => reachOf[piece.kind](placed, from, piece)).orElse([]);

export const reach = {of};
