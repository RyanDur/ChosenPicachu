import {maybe, Maybe, not} from '@ryandur/sand';
import {Square} from '../squares';
import {Piece, Side} from './piece';

export type Board = ReadonlyMap<Square, Piece>;

export type OccupiedSquare = readonly [Square, Piece];

type PlacedPiece = Piece & {readonly square: Square};

const pieceOn = (placed: Board, square: Square): Maybe<Piece> => maybe(placed.get(square));

const isEmpty = (placed: Board, square: Square): boolean => not(placed.has(square));

const isPawn = (placed: Board, square: Square): boolean =>
  pieceOn(placed, square).map(({kind}) => kind === 'pawn').orElse(false);

const everyPiece = (placed: Board): readonly PlacedPiece[] =>
  [...placed].map(([square, piece]) => ({...piece, square}));

const piecesOf = (placed: Board, side: Side): readonly PlacedPiece[] =>
  everyPiece(placed).filter(piece => piece.side === side);

export const board = {pieceOn, isEmpty, isPawn, everyPiece, piecesOf};
