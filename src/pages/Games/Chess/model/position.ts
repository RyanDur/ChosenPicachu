import {maybe, Maybe} from '@ryandur/sand';
import {Rank, Square, squares} from './squares';
import {Kind, Piece, pieces, Side} from './pieces';

export type Position = ReadonlyMap<Square, Piece>;

export type Move = {readonly from: Square; readonly to: Square};

export type OnASquare = {
  named: () => string;
  whenOccupied: <T>(draw: (piece: Piece) => T) => T | null;
};

const backRow: readonly Kind[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];

const lineUp = (side: Side, rank: Rank, kindAt: (at: number) => Kind): readonly (readonly [Square, Piece])[] =>
  squares.onRank(rank).map((square, at) => [square, {side, kind: kindAt(at)}]);

const starting: Position = new Map([
  ...lineUp('white', 1, at => backRow[at]),
  ...lineUp('white', 2, () => 'pawn'),
  ...lineUp('black', 7, () => 'pawn'),
  ...lineUp('black', 8, at => backRow[at])
]);

const pieceOn = (placed: Position, square: Square): Maybe<Piece> => maybe(placed.get(square));

const on = (placed: Position, square: Square): OnASquare => {
  const standing = pieceOn(placed, square);
  return {
    named: () => `${square}, ${standing.map(pieces.named).orElse('empty')}`,
    whenOccupied: draw => standing.map(draw).orNull()
  };
};

const moved = (placed: Position, {from, to}: Move): Position => new Map([
  ...[...placed].filter(([square]) => square !== from && square !== to),
  ...pieceOn(placed, from).map((piece): (readonly [Square, Piece])[] => [[to, piece]]).orElse([])
]);

export const position = {starting, pieceOn, on, moved};
