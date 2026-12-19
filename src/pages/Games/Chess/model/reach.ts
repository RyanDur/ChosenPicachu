import {Maybe, not} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Direction, Square, squares} from './squares';
import {Side} from './pieces';
import {Placement, placement} from './placement';

const alongRowAndColumn: readonly Direction[] = ['left', 'right', 'up', 'down'];

const alongDiagonals: readonly Direction[] = ['upLeft', 'upRight', 'downLeft', 'downRight'];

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

const of = (placed: Placement, from: Square): Maybe<readonly Square[]> =>
  placement.pieceOn(placed, from).mBind(piece => unions.someCaseOf(piece, 'kind', {
    rook: ({side}): readonly Square[] => openIn(placed, from, side, alongRowAndColumn),
    bishop: ({side}): readonly Square[] => openIn(placed, from, side, alongDiagonals),
    queen: ({side}): readonly Square[] => openIn(placed, from, side, [...alongRowAndColumn, ...alongDiagonals])
  }));

export const reach = {of};
