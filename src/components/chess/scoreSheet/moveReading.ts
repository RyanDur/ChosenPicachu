import {has, Maybe, not} from '@ryandur/sand';
import {Move} from '../move';
import {Kind, Piece, Placement, Side} from '../pieces';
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

const kindTaken = (placed: Placement, move: Move): Maybe<Kind> =>
  placement.pieceOn(placed, move.to)
    .or(() => placement.takenEnPassant(placed, move).mBind(square => placement.pieceOn(placed, square)))
    .map(({kind}) => kind);

const oneStepPlacement = (placed: Placement, move: Move): Placement => placement.takenEnPassant(placed, move)
  .map(passed => placement.moved(placed, {from: passed, to: move.to}))
  .orElse(placed);

const ableToReach = (placed: Placement, {side, kind}: Piece, to: Square): readonly Square[] =>
  [...placed]
    .filter(([from, piece]) => piece.kind === kind
      && arbiter.offers({placed, moves: [], turn: side, over: false}, {from, to}))
    .map(([from]) => from);

const likePiecesFor = (placed: Placement, piece: Piece, {from, to}: Move): readonly Square[] =>
  ableToReach(placed, piece, to).filter(square => square !== from);

const couldTakeElsewhere = (placed: Placement, piece: Piece, taken: Kind, to: Square): boolean =>
  [...placed].some(([square, {side, kind}]) => square !== to && side !== piece.side && kind === taken
    && has(ableToReach(placed, piece, square)));

const disambiguation = (from: Square, others: readonly Square[]): string => {
  if (not(has(others))) return '';
  if (others.every(other => fileOf(other) !== fileOf(from))) return fileOf(from);
  return others.every(other => rankOf(other) !== rankOf(from)) ? rankOf(from) : from;
};

const pawnsFile = (placed: Placement, move: Move): string => placement.takes(placed, move) ? fileOf(move.from) : '';

const originMark = (placed: Placement, piece: Piece, move: Move, others: readonly Square[]): string =>
  piece.kind === 'pawn' ? pawnsFile(placed, move) : disambiguation(move.from, others);

const of = (placed: Placement, piece: Piece, move: Move): MoveReading => {
  const others = likePiecesFor(oneStepPlacement(placed, move), piece, move);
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
