import {maybe} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';
import {GameActionFailure} from '@components/lichess';
import {LagReason} from '@components/lichess';
import {Chat, GameNews, PositionNews} from '@components/lichess/followedGame';
import {OutgoingLine, ChatComposer, chatComposer} from './chatComposer';

type FollowedGameKey = {readonly id: string; readonly player?: string};

export type AnswerStanding = 'asking' | 'busy' | 'silent';

export type GameRefusal = 'notFound' | 'tooFast' | 'notStandard' | 'unreadable';

type FollowedGameState = {
  readonly asked: FollowedGameKey;
  readonly position?: PositionNews;
  readonly chat?: Chat;
  readonly composer: ChatComposer;
  readonly unanswered: AnswerStanding;
  readonly refused?: GameRefusal;
  readonly behind?: LagReason;
  readonly isFollowedInAnotherTab: boolean;
};

type Told = {readonly type: 'told'; readonly asked: FollowedGameKey; readonly news: GameNews};

type LineChange =
  | {readonly type: 'lineTyped'; readonly asked: FollowedGameKey; readonly typed: string}
  | {readonly type: 'lineSent'; readonly asked: FollowedGameKey; readonly line: OutgoingLine}
  | {readonly type: 'lineTaken'; readonly asked: FollowedGameKey; readonly line: OutgoingLine}
  | {
    readonly type: 'lineNotTaken'; readonly asked: FollowedGameKey; readonly line: OutgoingLine;
    readonly why: GameActionFailure;
  }
  | {readonly type: 'lineUnheard'; readonly asked: FollowedGameKey};

const askingFor = (asked: FollowedGameKey): FollowedGameState => ({
  asked, composer: chatComposer.nothingSaid, unanswered: 'asking', isFollowedInAnotherTab: false
});

const refusedFor = (asked: FollowedGameKey, why: GameRefusal): FollowedGameState =>
  ({...askingFor(asked), refused: why});

const isAbout = (held: FollowedGameState, asked: FollowedGameKey): boolean =>
  held.asked.id === asked.id && held.asked.player === asked.player;

const heardAbout = (held: FollowedGameState, asked: FollowedGameKey): FollowedGameState =>
  isAbout(held, asked) ? held : askingFor(asked);

const change = actions.creatorsOf<Told | LineChange>();

const told = change('told');

const lineTyped = change('lineTyped');

const lineSent = change('lineSent');

const lineTaken = change('lineTaken');

const lineNotTaken = change('lineNotTaken');

const lineUnheard = change('lineUnheard');

const awaited = (chat: Chat): Chat => ({...chat, isAwaited: true});

const afterNews = (held: FollowedGameState, {asked, news}: Told): FollowedGameState => {
  const followed = heardAbout(held, asked);
  return unions.caseOf(news, {
    position: (position): FollowedGameState => ({...followed, position, behind: undefined}),
    chatAskedFor: (): FollowedGameState =>
      ({...followed, chat: awaited(maybe(followed.chat).orElse({lines: [], isNotReadYet: true}))}),
    chatWithheld: (): FollowedGameState => ({...followed, chat: undefined}),
    chat: ({lines, missing, isAwaited}): FollowedGameState => {
      const chat = {lines, missing, isAwaited};
      return {...followed, chat, composer: chatComposer.heard(followed.composer, chat)};
    },
    fellBehind: ({why}): FollowedGameState => ({...followed, unanswered: why, behind: why}),
    followedBy: ({tab}): FollowedGameState => tab === 'another'
      ? {...followed, isFollowedInAnotherTab: true}
      : {...followed, isFollowedInAnotherTab: false, chat: maybe(followed.chat).map(awaited).orElse(undefined)},
    notFound: (): FollowedGameState => refusedFor(asked, 'notFound'),
    tooFast: (): FollowedGameState => refusedFor(asked, 'tooFast'),
    notStandard: (): FollowedGameState => refusedFor(asked, 'notStandard'),
    unreadable: (): FollowedGameState => refusedFor(asked, 'unreadable'),
    signInEnded: (): FollowedGameState => askingFor(asked)
  });
};

const saidWith = (
  held: FollowedGameState, asked: LineChange['asked'], after: (said: ChatComposer) => ChatComposer
): FollowedGameState =>
  isAbout(held, asked) ? {...held, composer: after(held.composer)} : held;

const reduce = reducers.from<FollowedGameState, Told | LineChange>({
  told: (held, heard): FollowedGameState => afterNews(held, heard),
  lineTyped: (held, {asked, typed}): FollowedGameState =>
    saidWith(held, asked, said => chatComposer.typing(said, typed)),
  lineSent: (held, {asked, line}): FollowedGameState => saidWith(held, asked, said => chatComposer.sending(said, line)),
  lineTaken: (held, {asked, line}): FollowedGameState => saidWith(held, asked, said => chatComposer.taken(said, line)),
  lineNotTaken: (held, {asked, line, why}): FollowedGameState =>
    saidWith(held, asked, said => chatComposer.notTaken(said, line, why)),
  lineUnheard: (held, {asked}): FollowedGameState => saidWith(held, asked, chatComposer.unheard)
});

export const followedGameState = {
  initial: askingFor({id: ''}),
  reduce,
  told,
  lineTyped,
  lineSent,
  lineTaken,
  lineNotTaken,
  lineUnheard,
  heardAbout
};
