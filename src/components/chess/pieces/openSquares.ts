import {maybe, not} from '@ryandur/sand';
import {RowAndColumn, Square, squares, Way} from '../squares';
import {Board} from './board';
import {Side} from './piece';

const mayLandOn = (placed: Board, side: Side, square: Square): boolean =>
  maybe(placed.get(square)).map(piece => piece.side !== side).orElse(true);

const isClear = (placed: Board, passed: readonly Square[]): boolean =>
  passed.every(square => not(placed.has(square)));

const openAlong = (placed: Board, side: Side, line: readonly Square[]): readonly Square[] =>
  line.filter((square, at) => isClear(placed, line.slice(0, at)) && mayLandOn(placed, side, square));

const alongWays = (
  placed: Board, from: Square, side: Side, ways: readonly Way[]
): readonly Square[] =>
  ways.flatMap(way => openAlong(placed, side, squares.lineFrom(from, way)));

const atDistances = (
  placed: Board, from: Square, side: Side, distances: readonly RowAndColumn[]
): readonly Square[] =>
  distances
    .flatMap((by): readonly Square[] => squares.awayFrom(from, by).map(square => [square]).orElse([]))
    .filter(square => mayLandOn(placed, side, square));

export const openSquares = {alongWays, atDistances};
