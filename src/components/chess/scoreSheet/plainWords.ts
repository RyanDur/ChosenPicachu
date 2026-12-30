import {is, maybe, Maybe} from '@ryandur/sand';
import {Castle} from '../rules';
import {MoveReading} from './moveReading';
import {Threat, threats} from './threats';

const castled = ({wing}: Castle, threat: Maybe<Threat>): string =>
  `castles on the ${wing}’s side${threats.said(threat)}`;

const of = ({kind, cameFrom, taken, enPassant, from, to, becomes, threat}: MoveReading): string => [
  kind,
  is(cameFrom) || taken.map(() => true).orElse(false) ? ` on ${from}` : '',
  taken.map(() => ' takes on ').orElse(' to '),
  to,
  enPassant ? ' in passing' : '',
  maybe(becomes).map(promoted => `, becoming a ${promoted}`).orElse(''),
  threats.said(threat)
].join('');

export const plainWords = {of, castled};
