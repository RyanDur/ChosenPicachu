import {has, is, maybe, Maybe, not} from '@ryandur/sand';
import {Chat, WhyNotTaken} from '../lichess';

type Lines = Chat['lines'];

type Counted = {readonly alreadySaid: number; readonly isInPart: boolean};

export type LineSent = {readonly words: string; readonly counted: Counted};

export type WhyNotSaid = WhyNotTaken | 'unheard';

type Sent = {
  readonly line: LineSent;
  readonly counted: Counted;
  readonly stands: 'out' | 'taken' | 'notSaid';
  readonly whyNot?: WhyNotSaid;
};

export type Saying = {
  readonly typed: string;
  readonly logIsAtItsEnd: boolean;
  readonly logFollowsTheLine: boolean;
  readonly sent?: Sent;
};

export type WhereTheLogIs = {readonly atItsEnd: boolean};

const nothingSaid: Saying = {typed: '', logIsAtItsEnd: true, logFollowsTheLine: false};

const typing = (held: Saying, typed: string): Saying => ({...held, typed});

// Lichess lowers the capitals of a line written in them (ChatApi.scala, lichess-org/lila)
const timesSaid = (lines: Lines, words: string): number => lines
  .filter(({by, text}) => by === 'player' && text.toLowerCase() === words.toLowerCase()).length;

const isInPart = ({missing, isAwaited}: Chat): boolean => has(missing) || is(isAwaited);

const countedIn = (chat: Chat, words: string): Counted =>
  ({alreadySaid: timesSaid(chat.lines, words), isInPart: isInPart(chat)});

const lineAfter = (chat: Chat, words: string): LineSent => ({words, counted: countedIn(chat, words)});

// the log's end keeps its newest line in view, so a line sent from there needs no snap: Firefox scrolls a wheel turn by
// the snap it had before the turn, and a snap that never lands would take the reader's first turn
const sending = (held: Saying, line: LineSent): Saying =>
  ({...held, logFollowsTheLine: not(held.logIsAtItsEnd), sent: {line, counted: line.counted, stands: 'out'}});

// Lichess's answer to one line can come after that line did, when the next is already out
const answered = (held: Saying, {line, ...told}: Omit<Sent, 'counted'>): Saying => maybe(held.sent)
  .mBind(sent => maybe(sent.line === line ? sent : undefined))
  .map(({counted}): Saying => ({...held, sent: {line, counted, ...told}})).orElse(held);

const taken = (held: Saying, line: LineSent): Saying => answered(held, {line, stands: 'taken'});

const notTaken = (held: Saying, line: LineSent, whyNot: WhyNotTaken): Saying =>
  answered(held, {line, stands: 'notSaid', whyNot});

const isWaitedFor = ({sent}: Saying): boolean => maybe(sent).map(({stands}) => stands === 'taken').orElse(false);

const unheard = (held: Saying): Saying => maybe(isWaitedFor(held) ? held.sent : undefined)
  .map((sent): Saying => ({...held, sent: {...sent, stands: 'notSaid', whyNot: 'unheard'}})).orElse(held);

// Lichess says ok to a line it drops too (ChatApi.scala, lichess-org/lila)
const isArrivedIn = ({lines}: Chat, {line, counted}: Sent): boolean =>
  timesSaid(lines, line.words) > counted.alreadySaid;

// Lichess's whole answer can hold lines the player said before the page knew of them, so the count starts again there
const isTheFirstWhole = (chat: Chat, {counted}: Sent): boolean => counted.isInPart && not(isInPart(chat));

const mayStillArrive: Readonly<Record<WhyNotSaid, boolean>> = {
  silent: true, unheard: true, busy: false, refused: false, signedOut: false, signInEnded: false
};

const isLookedFor = ({whyNot}: Sent): boolean => maybe(whyNot).map(why => mayStillArrive[why]).orElse(true);

const lookedFor = ({sent}: Saying): Maybe<Sent> => maybe(sent)
  .mBind(line => maybe(isLookedFor(line) ? line : undefined));

const heard = (held: Saying, chat: Chat): Saying => lookedFor(held).map((sent): Saying => {
  if (isTheFirstWhole(chat, sent)) return {...held, sent: {...sent, counted: countedIn(chat, sent.line.words)}};
  return isArrivedIn(chat, sent)
    ? {typed: held.typed.trim() === sent.line.words ? '' : held.typed, logIsAtItsEnd: held.logIsAtItsEnd, logFollowsTheLine: false}
    : held;
}).orElse(held);

const isOut = ({sent}: Saying): boolean => maybe(sent).map(({stands}) => stands !== 'notSaid').orElse(false);

const logFollowsTheLine = (held: Saying): boolean => held.logFollowsTheLine && isOut(held);

const logStopsFollowing = (held: Saying): Saying => held.logFollowsTheLine ? {...held, logFollowsTheLine: false} : held;

const logMoves = (held: Saying, {atItsEnd}: WhereTheLogIs): Saying =>
  held.logIsAtItsEnd === atItsEnd ? held : {...held, logIsAtItsEnd: atItsEnd};

const whyNot = ({sent}: Saying): Maybe<WhyNotSaid> => maybe(sent).mBind(line => maybe(line.whyNot));

export const saying = {
  nothingSaid, typing, lineAfter, sending, taken, notTaken, unheard, heard, isOut, isWaitedFor, logFollowsTheLine,
  logStopsFollowing, logMoves, whyNot
};
