import {Maybe, not} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Square, squares, Step} from './squares';
import {Side} from './pieces';
import {Placement, placement} from './placement';

const alongRowAndColumn: readonly Step[] = ['left', 'right', 'up', 'down'];

const mayLandOn = (placed: Placement, side: Side, square: Square): boolean =>
  placement.pieceOn(placed, square).map(piece => piece.side !== side).orElse(true);

const isClear = (placed: Placement, passed: readonly Square[]): boolean =>
  passed.every(square => not(placed.has(square)));

const openAlong = (placed: Placement, side: Side, line: readonly Square[]): readonly Square[] =>
  line.filter((square, at) => isClear(placed, line.slice(0, at)) && mayLandOn(placed, side, square));

const of = (placed: Placement, from: Square): Maybe<readonly Square[]> =>
  placement.pieceOn(placed, from).mBind(piece => unions.someCaseOf(piece, 'kind', {
    rook: ({side}): readonly Square[] =>
      alongRowAndColumn.flatMap(step => openAlong(placed, side, squares.lineFrom(from, step)))
  }));

export const reach = {of};
