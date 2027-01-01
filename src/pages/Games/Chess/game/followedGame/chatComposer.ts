import {has, is, maybe, Maybe, not} from '@ryandur/sand';
import {unions} from '@components/unions';
import {GameActionFailure} from '@components/lichess';
import {Chat} from '@components/lichess/followedGame';

type PlayersLines = {readonly count: number; readonly isInPart: boolean};

export type OutgoingLine = {readonly words: string; readonly saidBefore: PlayersLines};

export type UnsaidReason = GameActionFailure | 'unheard';

type Standing =
  | {readonly type: 'out'}
  | {readonly type: 'newLineCame'}
  | {readonly type: 'taken'}
  | {readonly type: 'notSaid'; readonly why: UnsaidReason};

type SentLine = {readonly line: OutgoingLine; readonly saidBefore: PlayersLines; readonly standing: Standing};

export type ChatComposer = {readonly typed: string; readonly sent?: SentLine};

const nothingSaid: ChatComposer = {typed: ''};

const typing = (held: ChatComposer, typed: string): ChatComposer => ({...held, typed});

const isInPart = ({missing, isAwaited}: Chat): boolean => has(missing) || is(isAwaited);

const playersLinesIn = (chat: Chat): PlayersLines =>
  ({count: chat.lines.filter(({by}) => by === 'player').length, isInPart: isInPart(chat)});

const lineAfter = (chat: Chat, words: string): OutgoingLine => ({words, saidBefore: playersLinesIn(chat)});

const sending = (held: ChatComposer, line: OutgoingLine): ChatComposer =>
  ({...held, sent: {line, saidBefore: line.saidBefore, standing: {type: 'out'}}});

const said = (typed: string, {line}: SentLine): ChatComposer => ({typed: typed.trim() === line.words ? '' : typed});

const standingAs = (held: ChatComposer, sent: SentLine, standing: Standing): ChatComposer =>
  ({...held, sent: {...sent, standing}});

const saidIfNewLineCame = (held: ChatComposer, sent: SentLine, otherwise: Standing): ChatComposer =>
  unions.someCaseOf(sent.standing, {newLineCame: (): ChatComposer => said(held.typed, sent)})
    .orElse(standingAs(held, sent, otherwise));

// Lichess can answer a line after the player has gone to another game, come back and sent the next
const answered = (
  held: ChatComposer, line: OutgoingLine, after: (sent: SentLine) => ChatComposer
): ChatComposer => maybe(held.sent).mBind(sent => maybe(sent.line === line ? sent : undefined)).map(after).orElse(held);

const taken = (held: ChatComposer, line: OutgoingLine): ChatComposer =>
  answered(held, line, sent => saidIfNewLineCame(held, sent, {type: 'taken'}));

const mayStillArrive: Readonly<Record<UnsaidReason, boolean>> = {
  silent: true, unheard: true, busy: false, refused: false, signedOut: false, signInEnded: false
};

const notTaken = (held: ChatComposer, line: OutgoingLine, why: GameActionFailure): ChatComposer =>
  answered(held, line, sent => mayStillArrive[why]
    ? saidIfNewLineCame(held, sent, {type: 'notSaid', why})
    : standingAs(held, sent, {type: 'notSaid', why}));

const isWaitedFor = ({sent}: ChatComposer): boolean =>
  maybe(sent).map(({standing}) => standing.type === 'taken').orElse(false);

const unheard = (held: ChatComposer): ChatComposer => maybe(isWaitedFor(held) ? held.sent : undefined)
  .map(sent => standingAs(held, sent, {type: 'notSaid', why: 'unheard'})).orElse(held);

// Lichess's whole answer can hold lines the player said before the page knew of them, so the count starts again there
const isFirstWhole = (chat: Chat, {saidBefore}: SentLine): boolean => saidBefore.isInPart && not(isInPart(chat));

// Lichess changes the words of some lines, such as by leaving out their emoji (ChatApi.scala, lichess-org/lila), and
// says ok to a line it drops, so a line is said once Lichess has taken it and a new line of the player's has come. One
// it never answered for may have gone through, so that counts as said too once a new line comes
const heard = (held: ChatComposer, chat: Chat): ChatComposer => maybe(held.sent).map((sent): ChatComposer => {
  const now = playersLinesIn(chat);
  if (isFirstWhole(chat, sent)) return {...held, sent: {...sent, saidBefore: now}};
  if (now.count <= sent.saidBefore.count) return held;
  return unions.caseOf(sent.standing, {
    out: (): ChatComposer => standingAs(held, sent, {type: 'newLineCame'}),
    newLineCame: (): ChatComposer => held,
    taken: (): ChatComposer => said(held.typed, sent),
    notSaid: ({why}): ChatComposer => mayStillArrive[why] ? said(held.typed, sent) : held
  });
}).orElse(held);

const isOut = ({sent}: ChatComposer): boolean =>
  maybe(sent).map(({standing}) => standing.type !== 'notSaid').orElse(false);

const unsaidReason = ({sent}: ChatComposer): Maybe<UnsaidReason> => maybe(sent)
  .mBind(({standing}) => unions.someCaseOf(standing, {notSaid: ({why}): UnsaidReason => why}));

export const chatComposer = {
  nothingSaid, typing, lineAfter, sending, taken, notTaken, unheard, heard, isOut, isWaitedFor, unsaidReason
};
