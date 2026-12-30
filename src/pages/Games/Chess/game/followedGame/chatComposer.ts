import {has, is, maybe, Maybe, not} from '@ryandur/sand';
import {GameActionFailure} from '@components/lichess';
import {Chat} from '@components/lichess/followedGame';

type Lines = Chat['lines'];

type LineCount = {readonly alreadySaid: number; readonly isInPart: boolean};

export type OutgoingLine = {readonly words: string; readonly counted: LineCount};

export type UnsaidReason = GameActionFailure | 'unheard';

type SentLine = {
  readonly line: OutgoingLine;
  readonly counted: LineCount;
  readonly stands: 'out' | 'taken' | 'notSaid';
  readonly unsaidReason?: UnsaidReason;
};

export type ChatComposer = {readonly typed: string; readonly sent?: SentLine};

const nothingSaid: ChatComposer = {typed: ''};

const typing = (held: ChatComposer, typed: string): ChatComposer => ({...held, typed});

// Lichess lowers the capitals of a line written in them (ChatApi.scala, lichess-org/lila)
const timesSaid = (lines: Lines, words: string): number => lines
  .filter(({by, text}) => by === 'player' && text.toLowerCase() === words.toLowerCase()).length;

const isInPart = ({missing, isAwaited}: Chat): boolean => has(missing) || is(isAwaited);

const countedIn = (chat: Chat, words: string): LineCount =>
  ({alreadySaid: timesSaid(chat.lines, words), isInPart: isInPart(chat)});

const lineAfter = (chat: Chat, words: string): OutgoingLine => ({words, counted: countedIn(chat, words)});

const sending = (held: ChatComposer, line: OutgoingLine): ChatComposer =>
  ({...held, sent: {line, counted: line.counted, stands: 'out'}});

// Lichess's answer to one line can come after that line did, when the next is already out
const answered = (held: ChatComposer, {line, ...told}: Omit<SentLine, 'counted'>): ChatComposer => maybe(held.sent)
  .mBind(sent => maybe(sent.line === line ? sent : undefined))
  .map(({counted}): ChatComposer => ({...held, sent: {line, counted, ...told}})).orElse(held);

const taken = (held: ChatComposer, line: OutgoingLine): ChatComposer => answered(held, {line, stands: 'taken'});

const notTaken = (held: ChatComposer, line: OutgoingLine, unsaidReason: GameActionFailure): ChatComposer =>
  answered(held, {line, stands: 'notSaid', unsaidReason});

const isWaitedFor = ({sent}: ChatComposer): boolean => maybe(sent).map(({stands}) => stands === 'taken').orElse(false);

const unheard = (held: ChatComposer): ChatComposer => maybe(isWaitedFor(held) ? held.sent : undefined)
  .map((sent): ChatComposer => ({...held, sent: {...sent, stands: 'notSaid', unsaidReason: 'unheard'}})).orElse(held);

// Lichess says ok to a line it drops too (ChatApi.scala, lichess-org/lila)
const isArrivedIn = ({lines}: Chat, {line, counted}: SentLine): boolean =>
  timesSaid(lines, line.words) > counted.alreadySaid;

// Lichess's whole answer can hold lines the player said before the page knew of them, so the count starts again there
const isTheFirstWhole = (chat: Chat, {counted}: SentLine): boolean => counted.isInPart && not(isInPart(chat));

const mayStillArrive: Readonly<Record<UnsaidReason, boolean>> = {
  silent: true, unheard: true, busy: false, refused: false, signedOut: false, signInEnded: false
};

const isLookedFor = ({unsaidReason}: SentLine): boolean =>
  maybe(unsaidReason).map(why => mayStillArrive[why]).orElse(true);

const lookedFor = ({sent}: ChatComposer): Maybe<SentLine> => maybe(sent)
  .mBind(line => maybe(isLookedFor(line) ? line : undefined));

const heard = (held: ChatComposer, chat: Chat): ChatComposer => lookedFor(held).map((sent): ChatComposer => {
  if (isTheFirstWhole(chat, sent)) return {...held, sent: {...sent, counted: countedIn(chat, sent.line.words)}};
  return isArrivedIn(chat, sent) ? {typed: held.typed.trim() === sent.line.words ? '' : held.typed} : held;
}).orElse(held);

const isOut = ({sent}: ChatComposer): boolean => maybe(sent).map(({stands}) => stands !== 'notSaid').orElse(false);

const unsaidReason = ({sent}: ChatComposer): Maybe<UnsaidReason> => maybe(sent).mBind(line => maybe(line.unsaidReason));

export const chatComposer = {
  nothingSaid, typing, lineAfter, sending, taken, notTaken, unheard, heard, isOut, isWaitedFor, unsaidReason
};
