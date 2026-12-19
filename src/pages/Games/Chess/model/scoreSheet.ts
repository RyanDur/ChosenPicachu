import {is, maybe, Maybe} from '@ryandur/sand';
import {arbiter} from './arbiter';
import {check} from './check';
import {Kind, Piece, pieces} from './pieces';
import {Move, Placement, placement} from './placement';
import {Square} from './squares';

type WrittenMove = {readonly notation: string; readonly words: string};

type Row = {readonly number: string; readonly white: WrittenMove; readonly black?: WrittenMove};

type Sheet = {readonly placed: Placement; readonly written: readonly WrittenMove[]};

type Threat = 'check' | 'checkmate';

const letters: Readonly<Record<Kind, string>> = {
  king: 'K',
  queen: 'Q',
  rook: 'R',
  bishop: 'B',
  knight: 'N',
  pawn: ''
};

const threatMarks: Readonly<Record<Threat, string>> = {check: '+', checkmate: '#'};

const fileOf = ([file]: Square): string => file;

const rankOf = ([, rank]: Square): string => rank;

const takes = (placed: Placement, {to}: Move): boolean => placed.has(to);

const likePiecesFor = (placed: Placement, {side, kind}: Piece, {from, to}: Move): readonly Square[] =>
  [...placed]
    .filter(([square, piece]) => square !== from && piece.kind === kind
      && arbiter.offers({placed, turn: side, over: false}, {from: square, to}))
    .map(([square]) => square);

const whichOne = (from: Square, others: readonly Square[]): string => {
  if (others.length === 0) return '';
  if (others.every(other => fileOf(other) !== fileOf(from))) return fileOf(from);
  return others.every(other => rankOf(other) !== rankOf(from)) ? rankOf(from) : from;
};

const cameFrom = (placed: Placement, piece: Piece, move: Move): string => {
  if (piece.kind === 'pawn') return takes(placed, move) ? fileOf(move.from) : '';
  return whichOne(move.from, likePiecesFor(placed, piece, move));
};

const threatAfter = (placed: Placement, {side}: Piece, move: Move): Maybe<Threat> =>
  maybe({placed: placement.moved(placed, move), turn: pieces.otherSide(side)},
    answering => check.isOn(answering.placed, answering.turn))
    .map((answering): Threat => arbiter.hasAMove(answering) ? 'check' : 'checkmate');

const notationOf = (placed: Placement, move: Move): string => placement.pieceOn(placed, move.from)
  .map(piece => [
    letters[piece.kind],
    cameFrom(placed, piece, move),
    takes(placed, move) ? 'x' : '',
    move.to,
    threatAfter(placed, piece, move).map(threat => threatMarks[threat]).orElse('')
  ].join(''))
  .orElse(move.to);

const wordsFor = (placed: Placement, move: Move): string => placement.pieceOn(placed, move.from)
  .map(piece => [
    piece.kind,
    is(cameFrom(placed, piece, move)) || takes(placed, move) ? ` on ${move.from}` : '',
    takes(placed, move) ? ' takes on ' : ' to ',
    move.to,
    threatAfter(placed, piece, move).map(threat => `, ${threat}`).orElse('')
  ].join(''))
  .orElse(move.to);

const withTheMove = ({placed, written}: Sheet, move: Move): Sheet => ({
  placed: placement.moved(placed, move),
  written: [...written, {notation: notationOf(placed, move), words: wordsFor(placed, move)}]
});

const blank: Sheet = {placed: placement.starting, written: []};

const rowsOf = (moves: readonly Move[]): readonly Row[] => {
  const {written} = moves.reduce(withTheMove, blank);
  return written
    .filter((_written, at) => at % 2 === 0)
    .map((white, at) => ({number: `${at + 1}.`, white, black: written[at * 2 + 1]}));
};

export const scoreSheet = {rowsOf, notationOf, wordsFor};
