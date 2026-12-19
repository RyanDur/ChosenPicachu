import {maybe, Maybe} from '@ryandur/sand';
import {Rank, Square, squares} from './squares';
import {Kind, Piece, pieces, Promoted, Side} from './pieces';

export type Placement = ReadonlyMap<Square, Piece>;

export type Move = {readonly from: Square; readonly to: Square; readonly becomes?: Promoted};

export type OnASquare = {
  named: () => string;
  whenOccupied: <T>(draw: (piece: Piece) => T) => T | null;
};

const backRow: readonly Kind[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];

const lineUp = (side: Side, rank: Rank, kindAt: (at: number) => Kind): readonly (readonly [Square, Piece])[] =>
  squares.onRank(rank).map((square, at) => [square, {side, kind: kindAt(at)}]);

const starting: Placement = new Map([
  ...lineUp('white', 1, at => backRow[at]),
  ...lineUp('white', 2, () => 'pawn'),
  ...lineUp('black', 7, () => 'pawn'),
  ...lineUp('black', 8, at => backRow[at])
]);

const pieceOn = (placed: Placement, square: Square): Maybe<Piece> => maybe(placed.get(square));

const startsOn = ({side, kind}: Piece, square: Square): boolean =>
  pieceOn(starting, square).map(first => first.side === side && first.kind === kind).orElse(false);

const on = (placed: Placement, square: Square): OnASquare => {
  const standing = pieceOn(placed, square);
  return {
    named: () => `${square}, ${standing.map(pieces.named).orElse('empty')}`,
    whenOccupied: draw => standing.map(draw).orNull()
  };
};

const promoted = (piece: Piece, {becomes}: Move): Piece =>
  maybe(becomes).map((kind): Piece => ({...piece, kind})).orElse(piece);

const moved = (placed: Placement, move: Move): Placement => new Map([
  ...[...placed].filter(([square]) => square !== move.from && square !== move.to),
  ...pieceOn(placed, move.from)
    .map((piece): (readonly [Square, Piece])[] => [[move.to, promoted(piece, move)]])
    .orElse([])
]);

export const placement = {starting, pieceOn, startsOn, on, moved};
