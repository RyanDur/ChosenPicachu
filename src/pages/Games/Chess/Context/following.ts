import {maybe} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';
import {Chat, GameNews, WhyNotTaken} from '../lichess';
import {LineSent, Saying, saying, WhereTheLogIs} from './saying';

type Asked = {readonly id: string; readonly player: string};

type Position = Extract<GameNews, {type: 'position'}>;

export type WhyBehind = Extract<GameNews, {type: 'behind'}>['why'];

export type Unanswered = 'asking' | 'busy' | 'silent';

export type Refused = 'notFound' | 'tooFast' | 'notStandard' | 'unreadable';

type Following = {
  readonly asked: Asked;
  readonly position?: Position;
  readonly chat?: Chat;
  readonly saying: Saying;
  readonly unanswered: Unanswered;
  readonly refused?: Refused;
  readonly behind?: WhyBehind;
  readonly isFollowedInAnotherTab: boolean;
};

type Told = {readonly type: 'told'; readonly asked: Asked; readonly news: GameNews};

type AboutALine =
  | {readonly type: 'lineTyped'; readonly asked: Asked; readonly typed: string}
  | {readonly type: 'lineSent'; readonly asked: Asked; readonly line: LineSent}
  | {readonly type: 'lineTaken'; readonly asked: Asked; readonly line: LineSent}
  | {readonly type: 'lineNotTaken'; readonly asked: Asked; readonly line: LineSent; readonly why: WhyNotTaken}
  | {readonly type: 'lineUnheard'; readonly asked: Asked}
  | {readonly type: 'logStoppedFollowing'; readonly asked: Asked}
  | {readonly type: 'logMoved'; readonly asked: Asked} & WhereTheLogIs;

const askingFor = (asked: Asked): Following => ({
  asked, saying: saying.nothingSaid, unanswered: 'asking', isFollowedInAnotherTab: false
});

const refusedFor = (asked: Asked, why: Refused): Following => ({...askingFor(asked), refused: why});

const isAbout = (held: Following, asked: Asked): boolean =>
  held.asked.id === asked.id && held.asked.player === asked.player;

const heardAbout = (held: Following, asked: Asked): Following => isAbout(held, asked) ? held : askingFor(asked);

const change = actions.creatorsOf<Told | AboutALine>();

const told = change('told');

const lineTyped = change('lineTyped');

const lineSent = change('lineSent');

const lineTaken = change('lineTaken');

const lineNotTaken = change('lineNotTaken');

const lineUnheard = change('lineUnheard');

const logStoppedFollowing = change('logStoppedFollowing');
const logMoved = change('logMoved');

const awaited = (chat: Chat): Chat => ({...chat, isAwaited: true});

const afterNews = (held: Following, {asked, news}: Told): Following => {
  const following = heardAbout(held, asked);
  return unions.caseOf(news, {
    position: (position): Following => ({...following, position, behind: undefined}),
    chatAskedFor: (): Following =>
      ({...following, chat: awaited(maybe(following.chat).orElse({lines: [], isNotReadYet: true}))}),
    chatWithheld: (): Following => ({...following, chat: undefined}),
    chat: ({lines, missing, isAwaited}): Following => {
      const chat = {lines, missing, isAwaited};
      return {...following, chat, saying: saying.heard(following.saying, chat)};
    },
    behind: ({why}): Following =>
      ({...following, unanswered: why, behind: why, saying: saying.logStopsFollowing(following.saying)}),
    followedBy: ({tab}): Following => tab === 'another'
      ? {...following, isFollowedInAnotherTab: true}
      : {...following, isFollowedInAnotherTab: false, chat: maybe(following.chat).map(awaited).orElse(undefined)},
    notFound: (): Following => refusedFor(asked, 'notFound'),
    tooFast: (): Following => refusedFor(asked, 'tooFast'),
    notStandard: (): Following => refusedFor(asked, 'notStandard'),
    unreadable: (): Following => refusedFor(asked, 'unreadable'),
    signInEnded: (): Following => askingFor(asked)
  });
};

const saidWith = (held: Following, asked: AboutALine['asked'], after: (said: Saying) => Saying): Following => {
  const said = isAbout(held, asked) ? after(held.saying) : held.saying;
  return said === held.saying ? held : {...held, saying: said};
};

const reduce = reducers.from<Following, Told | AboutALine>({
  told: (held, heard): Following => afterNews(held, heard),
  lineTyped: (held, {asked, typed}): Following => saidWith(held, asked, said => saying.typing(said, typed)),
  lineSent: (held, {asked, line}): Following => saidWith(held, asked, said => saying.sending(said, line)),
  lineTaken: (held, {asked, line}): Following => saidWith(held, asked, said => saying.taken(said, line)),
  lineNotTaken: (held, {asked, line, why}): Following =>
    saidWith(held, asked, said => saying.notTaken(said, line, why)),
  lineUnheard: (held, {asked}): Following => saidWith(held, asked, saying.unheard),
  logStoppedFollowing: (held, {asked}): Following => saidWith(held, asked, saying.logStopsFollowing),
  logMoved: (held, {asked, atItsEnd}): Following => saidWith(held, asked, said => saying.logMoves(said, {atItsEnd}))
});

export const following = {
  initial: askingFor({id: '', player: ''}),
  reduce,
  told,
  lineTyped,
  lineSent,
  lineTaken,
  lineNotTaken,
  lineUnheard,
  logStoppedFollowing,
  logMoved,
  heardAbout
};
