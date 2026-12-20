import {unions} from '@components/unions';
import {GameNews} from '../lichess';

type Asked = {readonly id: string; readonly player: string};

type Position = Extract<GameNews, {type: 'position'}>;

export type Unanswered = 'asking' | 'busy' | 'silent' | 'notFound';

type Following = {
  readonly asked: Asked;
  readonly position?: Position;
  readonly unanswered: Unanswered;
  readonly isBehind: boolean;
};

type Told = {readonly type: 'told'; readonly asked: Asked; readonly news: GameNews};

const askingFor = (asked: Asked): Following => ({asked, unanswered: 'asking', isBehind: false});

// the game followed before belongs to another address or another player
const heardAbout = (held: Following, asked: Asked): Following =>
  held.asked.id === asked.id && held.asked.player === asked.player ? held : askingFor(asked);

const told = (asked: Asked, news: GameNews): Told => ({type: 'told', asked, news});

const reduce = (held: Following, {asked, news}: Told): Following => {
  const following = heardAbout(held, asked);
  return unions.caseOf(news, 'type', {
    position: (position): Following => ({...following, position, isBehind: false}),
    behind: ({why}): Following => ({...following, unanswered: why, isBehind: true}),
    notFound: (): Following => ({...askingFor(asked), unanswered: 'notFound'}),
    signInEnded: (): Following => askingFor(asked)
  });
};

export const following = {
  initial: askingFor({id: '', player: ''}),
  reduce,
  told,
  heardAbout
};
