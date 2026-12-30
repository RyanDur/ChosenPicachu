import {has, is, maybe, Maybe, not} from '@ryandur/sand';
import {arbiter, Castle, check, Placement, placement} from './rules';
import {Kind, Piece, pieces, Side} from './pieces';
import {Move} from './move';
import {Square} from './squares';

type WrittenMove = {readonly notation: string; readonly words: string; readonly formal: string};

type Row = {
  readonly moveNumber: string;
  readonly white: WrittenMove;
  readonly whenBlackMoved: <Shown>(show: (move: WrittenMove) => Shown) => Shown | null;
};

type MoveAnnouncement = {readonly who: string; readonly written: string; readonly said: string};

export type ScoreSheet = {
  readonly rows: readonly Row[];
  readonly after: (moveCount: number) => MoveAnnouncement;
};

type Sheet = {readonly placed: Placement; readonly written: readonly WrittenMove[]};

type Threat = 'check' | 'checkmate';

type MoveReading = Move & {
  readonly side: Side;
  readonly kind: Kind;
  readonly cameFrom: string;
  readonly anotherCould: boolean;
  readonly takesOneOfSeveral: boolean;
  readonly taken: Maybe<Kind>;
  readonly enPassant: boolean;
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

const pieceNames: Readonly<Record<Kind, string>> = {
  king: 'King',
  queen: 'Queen',
  rook: 'Rook',
  bishop: 'Bishop',
  knight: 'Knight',
  pawn: 'Pawn'
};

const fileNames: Readonly<Record<string, string>> = {
  a: 'Queen’s Rook',
  b: 'Queen’s Knight',
  c: 'Queen’s Bishop',
  d: 'Queen',
  e: 'King',
  f: 'King’s Bishop',
  g: 'King’s Knight',
  h: 'King’s Rook'
};

const ranksCounted = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'] as const;

const ranksFrom: Readonly<Record<Side, readonly string[]>> = {
  white: ranksCounted,
  black: [...ranksCounted].reverse()
};

const threatMarks: Readonly<Record<Threat, string>> = {check: '+', checkmate: '#'};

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

const threatAfter = (placed: Placement, {side}: Piece, move: Move): Maybe<Threat> =>
  maybe({placed: placement.moved(placed, move), moves: [move], turn: pieces.otherSide(side)},
    answering => check.isOn(answering.placed, answering.turn))
    .map((answering): Threat => arbiter.hasMove(answering) ? 'check' : 'checkmate');

const readingOf = (placed: Placement, piece: Piece, move: Move): MoveReading => {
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
    threat: threatAfter(placed, piece, move)
  };
};

const threatMark = (threat: Maybe<Threat>): string => threat.map(given => threatMarks[given]).orElse('');

const threatSaid = (threat: Maybe<Threat>): string => threat.map(given => `, ${given}`).orElse('');

const castlingMarks: Readonly<Record<Castle['wing'], string>> = {king: 'O-O', queen: 'O-O-O'};

const castled = ({wing}: Castle, threat: Maybe<Threat>): WrittenMove => ({
  notation: `${castlingMarks[wing]}${threatMark(threat)}`,
  words: `castles on the ${wing}’s side${threatSaid(threat)}`,
  formal: `Castles on the ${pieceNames[wing]}’s side${threatSaid(threat)}`
});

const notationOf = ({kind, cameFrom, taken, to, becomes, threat}: MoveReading): string => [
  letters[kind],
  cameFrom,
  taken.map(() => 'x').orElse(''),
  to,
  maybe(becomes).map(promoted => `=${letters[promoted]}`).orElse(''),
  threatMark(threat)
].join('');

const wordsOf = ({kind, cameFrom, taken, enPassant, from, to, becomes, threat}: MoveReading): string => [
  kind,
  is(cameFrom) || taken.map(() => true).orElse(false) ? ` on ${from}` : '',
  taken.map(() => ' takes on ').orElse(' to '),
  to,
  enPassant ? ' in passing' : '',
  maybe(becomes).map(promoted => `, becoming a ${promoted}`).orElse(''),
  threatSaid(threat)
].join('');

const squareFrom = (side: Side, square: Square): string =>
  `${fileNames[fileOf(square)]} ${ranksFrom[side][Number(rankOf(square)) - 1]}`;

const formalOf = (
  {side, kind, anotherCould, takesOneOfSeveral, taken, enPassant, from, to, becomes, threat}: MoveReading
): string => [
  pieceNames[kind],
  anotherCould ? ` on ${squareFrom(side, from)}` : '',
  taken.map(other => ` takes ${pieceNames[other]}`).orElse(` to ${squareFrom(side, to)}`),
  takesOneOfSeveral ? ` on ${squareFrom(side, to)}` : '',
  enPassant ? ' in passing' : '',
  maybe(becomes).map(promoted => `, becoming a ${pieceNames[promoted]}`).orElse(''),
  threatSaid(threat)
].join('');

const writtenPieceMove = (reading: MoveReading): WrittenMove =>
  ({notation: notationOf(reading), words: wordsOf(reading), formal: formalOf(reading)});

const written = (placed: Placement, move: Move): WrittenMove => placement.pieceOn(placed, move.from)
  .map(piece => placement.castleMadeBy(placed, move)
    .map(castle => castled(castle, threatAfter(placed, piece, move)))
    .orElse(writtenPieceMove(readingOf(placed, piece, move))))
  .orElse({notation: move.to, words: move.to, formal: move.to});

const sheetWithMove = (sheet: Sheet, move: Move): Sheet => ({
  placed: placement.moved(sheet.placed, move),
  written: [...sheet.written, written(sheet.placed, move)]
});

const blank: Sheet = {placed: placement.starting, written: []};

const rowsFrom = (written: readonly WrittenMove[]): readonly Row[] => written
  .filter((_white, at) => at % 2 === 0)
  .map((white, at) => ({
    moveNumber: `${at + 1}.`,
    white,
    whenBlackMoved: show => maybe(written[at * 2 + 1]).map(show).orNull()
  }));

const startingAnnouncement: MoveAnnouncement = {
  who: 'Before the first move', written: 'The starting position', said: 'The starting position'
};

const of = (moves: readonly Move[]): ScoreSheet => {
  const sheet = moves.reduce(sheetWithMove, blank);
  return {
    rows: rowsFrom(sheet.written),
    after: moveCount => maybe(sheet.written[moveCount - 1]).map(({notation, words, formal}): MoveAnnouncement => ({
      who: `${pieces.sideNamed(moveCount % 2 === 0 ? 'black' : 'white')}, move ${Math.ceil(moveCount / 2)}`,
      written: `${formal} (${notation})`,
      said: `Move ${moveCount} of ${moves.length}, ${words}`
    })).orElse(startingAnnouncement)
  };
};

export const scoreSheet = {of, written};
