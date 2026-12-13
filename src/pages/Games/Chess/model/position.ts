import {maybe, Maybe} from '@ryandur/sand';
import {Rank, Square, squares} from './squares';
import {Kind, Piece, Side} from './pieces';

export type Position = ReadonlyMap<Square, Piece>;

const backRow: readonly Kind[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];

const set = (side: Side, rank: Rank, kindAt: (at: number) => Kind): readonly (readonly [Square, Piece])[] =>
  squares.onRank(rank).map((square, at) => [square, {side, kind: kindAt(at)}]);

const starting: Position = new Map([
  ...set('white', 1, at => backRow[at]),
  ...set('white', 2, () => 'pawn'),
  ...set('black', 7, () => 'pawn'),
  ...set('black', 8, at => backRow[at])
]);

const pieceOn = (placed: Position, square: Square): Maybe<Piece> => maybe(placed.get(square));

export const position = {starting, pieceOn};
