import {maybe, Maybe} from '@ryandur/sand';
import {Kind} from '../pieces';
import {Castle} from '../rules';
import {MoveReading} from './moveReading';
import {Threat} from './threats';

const letters: Readonly<Record<Kind, string>> = {
  king: 'K',
  queen: 'Q',
  rook: 'R',
  bishop: 'B',
  knight: 'N',
  pawn: ''
};

const threatMarks: Readonly<Record<Threat, string>> = {check: '+', checkmate: '#'};

const threatMark = (threat: Maybe<Threat>): string => threat.map(given => threatMarks[given]).orElse('');

const castlingMarks: Readonly<Record<Castle['wing'], string>> = {king: 'O-O', queen: 'O-O-O'};

const castled = ({wing}: Castle, threat: Maybe<Threat>): string => `${castlingMarks[wing]}${threatMark(threat)}`;

const of = ({kind, cameFrom, taken, to, becomes, threat}: MoveReading): string => [
  letters[kind],
  cameFrom,
  taken.map(() => 'x').orElse(''),
  to,
  maybe(becomes).map(promoted => `=${letters[promoted]}`).orElse(''),
  threatMark(threat)
].join('');

export const notation = {of, castled};
