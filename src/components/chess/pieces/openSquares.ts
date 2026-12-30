import {maybe, not} from '@ryandur/sand';
import {RowAndColumn, Square, squares, Way} from '../squares';
import {Placement, Side} from './piece';

const mayLandOn = (placed: Placement, side: Side, square: Square): boolean =>
  maybe(placed.get(square)).map(piece => piece.side !== side).orElse(true);

const isClear = (placed: Placement, passed: readonly Square[]): boolean =>
  passed.every(square => not(placed.has(square)));

const openAlong = (placed: Placement, side: Side, line: readonly Square[]): readonly Square[] =>
  line.filter((square, at) => isClear(placed, line.slice(0, at)) && mayLandOn(placed, side, square));

const alongWays = (
  placed: Placement, from: Square, side: Side, ways: readonly Way[]
): readonly Square[] =>
  ways.flatMap(way => openAlong(placed, side, squares.lineFrom(from, way)));

const atDistances = (
  placed: Placement, from: Square, side: Side, distances: readonly RowAndColumn[]
): readonly Square[] =>
  distances
    .flatMap((by): readonly Square[] => squares.awayFrom(from, by).map(square => [square]).orElse([]))
    .filter(square => mayLandOn(placed, side, square));

export const openSquares = {alongWays, atDistances};
