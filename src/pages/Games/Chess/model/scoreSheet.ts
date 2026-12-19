import {has, is, maybe, Maybe, not} from '@ryandur/sand';
import {unions} from '@components/unions';
import {arbiter} from './arbiter';
import {check} from './check';
import {Kind, Piece, pieces} from './pieces';
import {Move, Placement, placement} from './placement';
import {Square} from './squares';

type WrittenMove = {readonly notation: string; readonly words: string};

type Row = {readonly moveNumber: string; readonly white: WrittenMove; readonly black?: WrittenMove};

type Sheet = {readonly placed: Placement; readonly written: readonly WrittenMove[]};

type Threat = 'check' | 'checkmate';

type MoveReading = Move & {
  readonly kind: Kind;
  readonly cameFrom: string;
  readonly takes: boolean;
  readonly threat: Maybe<Threat>;
};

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
      && arbiter.offers({placed, moves: [], turn: side, over: false}, {from: square, to}))
    .map(([square]) => square);

const whichOne = (from: Square, others: readonly Square[]): string => {
  if (not(has(others))) return '';
  if (others.every(other => fileOf(other) !== fileOf(from))) return fileOf(from);
  return others.every(other => rankOf(other) !== rankOf(from)) ? rankOf(from) : from;
};

const whereFrom = (placed: Placement, piece: Piece, move: Move): string =>
  unions.someCaseOf(piece, 'kind', {pawn: (): string => takes(placed, move) ? fileOf(move.from) : ''})
    .either(pawnsFile => pawnsFile, () => whichOne(move.from, likePiecesFor(placed, piece, move)));

const threatAfter = (placed: Placement, {side}: Piece, move: Move): Maybe<Threat> =>
  maybe({placed: placement.moved(placed, move), moves: [move], turn: pieces.otherSide(side)},
    answering => check.isOn(answering.placed, answering.turn))
    .map((answering): Threat => arbiter.hasAMove(answering) ? 'check' : 'checkmate');

const readingOf = (placed: Placement, piece: Piece, move: Move): MoveReading => ({
  ...move,
  kind: piece.kind,
  cameFrom: whereFrom(placed, piece, move),
  takes: takes(placed, move),
  threat: threatAfter(placed, piece, move)
});

const notationOf = ({kind, cameFrom, takes: taking, to, becomes, threat}: MoveReading): string => [
  letters[kind],
  cameFrom,
  taking ? 'x' : '',
  to,
  maybe(becomes).map(promoted => `=${letters[promoted]}`).orElse(''),
  threat.map(given => threatMarks[given]).orElse('')
].join('');

const wordsOf = ({kind, cameFrom, takes: taking, from, to, becomes, threat}: MoveReading): string => [
  kind,
  is(cameFrom) || taking ? ` on ${from}` : '',
  taking ? ' takes on ' : ' to ',
  to,
  maybe(becomes).map(promoted => `, becoming a ${promoted}`).orElse(''),
  threat.map(given => `, ${given}`).orElse('')
].join('');

const written = (placed: Placement, move: Move): WrittenMove => placement.pieceOn(placed, move.from)
  .map(piece => readingOf(placed, piece, move))
  .map(reading => ({notation: notationOf(reading), words: wordsOf(reading)}))
  .orElse({notation: move.to, words: move.to});

const withTheMove = (sheet: Sheet, move: Move): Sheet => ({
  placed: placement.moved(sheet.placed, move),
  written: [...sheet.written, written(sheet.placed, move)]
});

const blank: Sheet = {placed: placement.starting, written: []};

const rowsOf = (moves: readonly Move[]): readonly Row[] => {
  const sheet = moves.reduce(withTheMove, blank);
  return sheet.written
    .filter((_white, at) => at % 2 === 0)
    .map((white, at) => ({moveNumber: `${at + 1}.`, white, black: sheet.written[at * 2 + 1]}));
};

export const scoreSheet = {rowsOf, written};
