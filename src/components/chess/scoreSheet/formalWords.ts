import {maybe, Maybe} from '@ryandur/sand';
import {pieces, Side} from '../pieces';
import {Castle} from '../rules';
import {Square} from '../squares';
import {MoveReading} from './moveReading';
import {Threat, threats} from './threats';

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

const squareFrom = (side: Side, [file, rank]: Square): string =>
  `${fileNames[file]} ${ranksFrom[side][Number(rank) - 1]}`;

const castled = ({wing}: Castle, threat: Maybe<Threat>): string =>
  `Castles on the ${pieces.nameOf(wing)}’s side${threats.said(threat)}`;

const of = (
  {side, kind, anotherCould, takesOneOfSeveral, taken, enPassant, from, to, becomes, threat}: MoveReading
): string => [
  pieces.nameOf(kind),
  anotherCould ? ` on ${squareFrom(side, from)}` : '',
  taken.map(other => ` takes ${pieces.nameOf(other)}`).orElse(` to ${squareFrom(side, to)}`),
  takesOneOfSeveral ? ` on ${squareFrom(side, to)}` : '',
  enPassant ? ' in passing' : '',
  maybe(becomes).map(promoted => `, becoming a ${pieces.nameOf(promoted)}`).orElse(''),
  threats.said(threat)
].join('');

export const formalWords = {of, castled};
