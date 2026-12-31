import {has, Maybe, not} from '@ryandur/sand';
import {Move} from '../move';
import {Board, board, Kind, Piece, pieces, Side} from '../pieces';
import {arbiter, placement} from '../rules';
import {Square} from '../squares';
import {Threat, threats} from './threats';

export type MoveReading = Move & {
  readonly side: Side;
  readonly kind: Kind;
  readonly cameFrom: string;
  readonly anotherCould: boolean;
  readonly takesOneOfSeveral: boolean;
  readonly taken: Maybe<Kind>;
  readonly enPassant: boolean;
  readonly threat: Maybe<Threat>;
};

const fileOf = ([file]: Square): string => file;

const rankOf = ([, rank]: Square): string => rank;

const kindTaken = (placed: Board, move: Move): Maybe<Kind> =>
  board.pieceOn(placed, move.to)
    .or(() => placement.takenEnPassant(placed, move).mBind(square => board.pieceOn(placed, square)))
    .map(({kind}) => kind);

const oneStepBoard = (placed: Board, move: Move): Board => placement.takenEnPassant(placed, move)
  .map(passed => placement.moved(placed, {from: passed, to: move.to}))
  .orElse(placed);

const ableToReach = (placed: Board, {side, kind}: Piece, to: Square): readonly Square[] =>
  board.piecesOf(placed, side)
    .filter(piece => piece.kind === kind
      && arbiter.offers({placed, moves: [], turn: side, over: false}, {from: piece.square, to}))
    .map(({square}) => square);

const likePiecesFor = (placed: Board, piece: Piece, {from, to}: Move): readonly Square[] =>
  ableToReach(placed, piece, to).filter(square => square !== from);

const couldTakeElsewhere = (placed: Board, piece: Piece, taken: Kind, to: Square): boolean =>
  board.piecesOf(placed, pieces.otherSide(piece.side)).some(({square, kind}) => square !== to && kind === taken
    && has(ableToReach(placed, piece, square)));

const disambiguation = (from: Square, others: readonly Square[]): string => {
  if (not(has(others))) return '';
  if (others.every(other => fileOf(other) !== fileOf(from))) return fileOf(from);
  return others.every(other => rankOf(other) !== rankOf(from)) ? rankOf(from) : from;
};

const pawnsFile = (placed: Board, move: Move): string => placement.takes(placed, move) ? fileOf(move.from) : '';

const originMark = (placed: Board, piece: Piece, move: Move, others: readonly Square[]): string =>
  piece.kind === 'pawn' ? pawnsFile(placed, move) : disambiguation(move.from, others);

const of = (placed: Board, piece: Piece, move: Move): MoveReading => {
  const others = likePiecesFor(oneStepBoard(placed, move), piece, move);
  const taken = kindTaken(placed, move);
  const enPassant = placement.takesEnPassant(placed, move);
  return {
    ...move,
    ...piece,
    cameFrom: originMark(placed, piece, move, others),
    anotherCould: has(others),
    takesOneOfSeveral: not(enPassant)
      && taken.map(kind => couldTakeElsewhere(placed, piece, kind, move.to)).orElse(false),
    taken,
    enPassant,
    threat: threats.after(placed, piece, move)
  };
};

export const moveReading = {of};
