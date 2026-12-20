import {unions} from '@components/unions';
import {Chat, GameNews} from '../lichess';

type Asked = {readonly id: string; readonly player: string};

type Position = Extract<GameNews, {type: 'position'}>;

export type WhyBehind = Extract<GameNews, {type: 'behind'}>['why'];

export type Unanswered = 'asking' | 'busy' | 'silent';

export type Refused = 'notFound' | 'tooFast' | 'notStandard' | 'unreadable';

type Following = {
  readonly asked: Asked;
  readonly position?: Position;
  readonly chat?: Chat;
  readonly unanswered: Unanswered;
  readonly refused?: Refused;
  readonly behind?: WhyBehind;
  readonly isFollowedInAnotherTab: boolean;
};

type Told = {readonly type: 'told'; readonly asked: Asked; readonly news: GameNews};

const askingFor = (asked: Asked): Following => ({
  asked, unanswered: 'asking', isFollowedInAnotherTab: false
});

const refusedFor = (asked: Asked, why: Refused): Following => ({...askingFor(asked), refused: why});

const heardAbout = (held: Following, asked: Asked): Following =>
  held.asked.id === asked.id && held.asked.player === asked.player ? held : askingFor(asked);

const told = (asked: Asked, news: GameNews): Told => ({type: 'told', asked, news});

const reduce = (held: Following, {asked, news}: Told): Following => {
  const following = heardAbout(held, asked);
  return unions.caseOf(news, 'type', {
    position: (position): Following => ({...following, position, behind: undefined}),
    chat: ({lines, missing}): Following => ({...following, chat: {lines, missing}}),
    behind: ({why}): Following => ({...following, unanswered: why, behind: why}),
    followedBy: ({tab}): Following => ({...following, isFollowedInAnotherTab: tab === 'another'}),
    notFound: (): Following => refusedFor(asked, 'notFound'),
    tooFast: (): Following => refusedFor(asked, 'tooFast'),
    notStandard: (): Following => refusedFor(asked, 'notStandard'),
    unreadable: (): Following => refusedFor(asked, 'unreadable'),
    signInEnded: (): Following => askingFor(asked)
  });
};

export const following = {
  initial: askingFor({id: '', player: ''}),
  reduce,
  told,
  heardAbout
};
