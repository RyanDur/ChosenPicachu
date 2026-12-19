import {Maybe, not} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Direction, RowAndColumn, Square, squares} from './squares';
import {Side} from './pieces';
import {Placement, placement} from './placement';

const alongRowAndColumn: readonly Direction[] = ['left', 'right', 'up', 'down'];

const alongDiagonals: readonly Direction[] = ['upLeft', 'upRight', 'downLeft', 'downRight'];

const everyDirection: readonly Direction[] = [...alongRowAndColumn, ...alongDiagonals];

const kingSteps: readonly RowAndColumn[] = everyDirection.map(direction => squares.directionDistances[direction]);

const knightLeaps: readonly RowAndColumn[] = [
  {row: -2, column: -1}, {row: -2, column: 1}, {row: -1, column: -2}, {row: -1, column: 2},
  {row: 1, column: -2}, {row: 1, column: 2}, {row: 2, column: -1}, {row: 2, column: 1}
];

const mayLandOn = (placed: Placement, side: Side, square: Square): boolean =>
  placement.pieceOn(placed, square).map(piece => piece.side !== side).orElse(true);

const isClear = (placed: Placement, passed: readonly Square[]): boolean =>
  passed.every(square => not(placed.has(square)));

const openAlong = (placed: Placement, side: Side, line: readonly Square[]): readonly Square[] =>
  line.filter((square, at) => isClear(placed, line.slice(0, at)) && mayLandOn(placed, side, square));

const openIn = (
  placed: Placement, from: Square, side: Side, directions: readonly Direction[]
): readonly Square[] =>
  directions.flatMap(direction => openAlong(placed, side, squares.lineFrom(from, direction)));

const landings = (
  placed: Placement, from: Square, side: Side, distances: readonly RowAndColumn[]
): readonly Square[] =>
  distances
    .flatMap((by): readonly Square[] => squares.awayFrom(from, by).map(square => [square]).orElse([]))
    .filter(square => mayLandOn(placed, side, square));

const of = (placed: Placement, from: Square): Maybe<readonly Square[]> =>
  placement.pieceOn(placed, from).mBind(piece => unions.someCaseOf(piece, 'kind', {
    rook: ({side}): readonly Square[] => openIn(placed, from, side, alongRowAndColumn),
    bishop: ({side}): readonly Square[] => openIn(placed, from, side, alongDiagonals),
    queen: ({side}): readonly Square[] => openIn(placed, from, side, everyDirection),
    knight: ({side}): readonly Square[] => landings(placed, from, side, knightLeaps),
    king: ({side}): readonly Square[] => landings(placed, from, side, kingSteps)
  }));

export const reach = {of};
