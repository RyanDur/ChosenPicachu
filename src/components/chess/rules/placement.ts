import {maybe, Maybe, not} from '@ryandur/sand';
import {Rank, Square, squares} from '../squares';
import {Board, board, Kind, OccupiedSquare, pawn, Piece, pieces, Side} from '../pieces';
import {Castle, castles} from './castles';
import {Move} from '../move';

export type BoardSquare = {
  named: () => string;
  whenOccupied: <T>(draw: (piece: Piece) => T) => T | null;
};

const backRow: readonly Kind[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];

const lineUp = (side: Side, rank: Rank, kindAt: (at: number) => Kind): readonly OccupiedSquare[] =>
  squares.onRank(rank).map((square, at) => [square, {side, kind: kindAt(at)}]);

const starting: Board = new Map([
  ...lineUp('white', 1, at => backRow[at]),
  ...lineUp('white', pawn.startingRank('white'), () => 'pawn'),
  ...lineUp('black', pawn.startingRank('black'), () => 'pawn'),
  ...lineUp('black', 8, at => backRow[at])
]);

const on = (placed: Board, square: Square): BoardSquare => {
  const piece = board.pieceOn(placed, square);
  return {
    named: () => `${square}, ${piece.map(pieces.named).orElse('empty')}`,
    whenOccupied: draw => piece.map(draw).orNull()
  };
};

const promoted = (piece: Piece, {becomes}: Move): Piece =>
  maybe(becomes).map((kind): Piece => ({...piece, kind})).orElse(piece);

const carried = (placed: Board, move: Move): Board => new Map([
  ...[...placed].filter(([square]) => square !== move.from && square !== move.to),
  ...board.pieceOn(placed, move.from)
    .map((piece): readonly OccupiedSquare[] => [[move.to, promoted(piece, move)]])
    .orElse([])
]);

const takenEnPassant = (placed: Board, {from, to}: Move): Maybe<Square> => {
  const {row, column} = squares.distanceBack(from, to);
  return maybe(board.isPawn(placed, from) && row !== 0 && board.isEmpty(placed, to) ? to : undefined)
    .mBind(empty => squares.awayFrom(empty, {row: 0, column}));
};

const takesEnPassant = (placed: Board, move: Move): boolean =>
  takenEnPassant(placed, move).map(() => true).orElse(false);

const takes = (placed: Board, move: Move): boolean =>
  not(board.isEmpty(placed, move.to)) || takesEnPassant(placed, move);

const without = (placed: Board, taken: Maybe<Square>): Board =>
  taken.map((gone): Board => new Map([...placed].filter(([square]) => square !== gone))).orElse(placed);

const castleMadeBy = (placed: Board, move: Move): Maybe<Castle> =>
  board.pieceOn(placed, move.from).mBind(piece => castles.madeBy(piece, move));

const everyPieceMoved = (placed: Board, move: Move): readonly Move[] =>
  [move, ...castleMadeBy(placed, move).map(({rook}): readonly Move[] => [rook]).orElse([])];

const moved = (placed: Board, move: Move): Board =>
  everyPieceMoved(placed, move).reduce(carried, without(placed, takenEnPassant(placed, move)));

export const placement = {
  starting, on, takenEnPassant, takesEnPassant, takes, castleMadeBy, everyPieceMoved, moved
};
