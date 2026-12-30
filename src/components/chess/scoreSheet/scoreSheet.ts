import {maybe, Maybe} from '@ryandur/sand';
import {Move} from '../move';
import {pieces, Placement} from '../pieces';
import {Castle, placement} from '../rules';
import {formalWords} from './formalWords';
import {MoveReading, moveReading} from './moveReading';
import {notation} from './notation';
import {plainWords} from './plainWords';
import {Threat, threats} from './threats';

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

const writtenCastle = (castle: Castle, threat: Maybe<Threat>): WrittenMove => ({
  notation: notation.castled(castle, threat),
  words: plainWords.castled(castle, threat),
  formal: formalWords.castled(castle, threat)
});

const writtenPieceMove = (reading: MoveReading): WrittenMove =>
  ({notation: notation.of(reading), words: plainWords.of(reading), formal: formalWords.of(reading)});

const written = (placed: Placement, move: Move): WrittenMove => placement.pieceOn(placed, move.from)
  .map(piece => placement.castleMadeBy(placed, move)
    .map(castle => writtenCastle(castle, threats.after(placed, piece, move)))
    .orElse(writtenPieceMove(moveReading.of(placed, piece, move))))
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
    after: moveCount => maybe(sheet.written[moveCount - 1]).map((shown): MoveAnnouncement => ({
      who: `${pieces.sideNamed(moveCount % 2 === 0 ? 'black' : 'white')}, move ${Math.ceil(moveCount / 2)}`,
      written: `${shown.formal} (${shown.notation})`,
      said: `Move ${moveCount} of ${moves.length}, ${shown.words}`
    })).orElse(startingAnnouncement)
  };
};

export const scoreSheet = {of, written};
