import {maybe, Maybe} from '@ryandur/sand';
import {Chat, WhyNotTaken} from '../lichess';

type Lines = Chat['lines'];

export type LineSent = {readonly words: string; readonly playersBefore: number};

export type WhyNotSaid = WhyNotTaken | 'unheard';

type Sent = {
  readonly line: LineSent;
  readonly stands: 'out' | 'taken' | 'notSaid';
  readonly whyNot?: WhyNotSaid;
};

export type Saying = {readonly typed: string; readonly sent?: Sent};

const nothingSaid: Saying = {typed: ''};

const typing = (held: Saying, typed: string): Saying => ({...held, typed});

const playersIn = (lines: Lines): number => lines.filter(({by}) => by === 'player').length;

const lineAfter = (lines: Lines, words: string): LineSent => ({words, playersBefore: playersIn(lines)});

const sending = (held: Saying, line: LineSent): Saying => ({...held, sent: {line, stands: 'out'}});

// Lichess's answer to one line can come after that line did, when the next is already out
const answered = (held: Saying, {line, ...told}: Sent): Saying => maybe(held.sent)
  .mBind(sent => maybe(sent.line === line ? sent : undefined))
  .map((): Saying => ({...held, sent: {line, ...told}})).orElse(held);

const taken = (held: Saying, line: LineSent): Saying => answered(held, {line, stands: 'taken'});

const notTaken = (held: Saying, line: LineSent, whyNot: WhyNotTaken): Saying =>
  answered(held, {line, stands: 'notSaid', whyNot});

const isWaitedFor = ({sent}: Saying): boolean => maybe(sent).map(({stands}) => stands === 'taken').orElse(false);

const unheard = (held: Saying): Saying => maybe(isWaitedFor(held) ? held.sent : undefined)
  .map(({line}): Saying => ({...held, sent: {line, stands: 'notSaid', whyNot: 'unheard'}})).orElse(held);

// Lichess says ok to a line it drops, and may change the words of one it keeps (ChatApi.scala, lichess-org/lila),
// so a line has arrived only once the chat holds one more of the player's
const heard = (held: Saying, lines: Lines): Saying => maybe(held.sent)
  .mBind(({line}) => maybe(playersIn(lines) > line.playersBefore ? line : undefined))
  .map(({words}): Saying => ({typed: held.typed.trim() === words ? '' : held.typed})).orElse(held);

const isOut = ({sent}: Saying): boolean => maybe(sent).map(({stands}) => stands !== 'notSaid').orElse(false);

const whyNot = ({sent}: Saying): Maybe<WhyNotSaid> => maybe(sent).mBind(line => maybe(line.whyNot));

export const saying = {
  nothingSaid, typing, lineAfter, sending, taken, notTaken, unheard, heard, isOut, isWaitedFor, whyNot
};
