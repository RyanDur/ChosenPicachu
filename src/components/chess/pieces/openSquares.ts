import {RowAndColumn, Square, squares, Way} from '../squares';
import {Board, board} from './board';
import {Side} from './piece';

const mayLandOn = (placed: Board, side: Side, square: Square): boolean =>
  board.pieceOn(placed, square).map(piece => piece.side !== side).orElse(true);

const isClear = (placed: Board, passed: readonly Square[]): boolean =>
  passed.every(square => board.isEmpty(placed, square));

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
