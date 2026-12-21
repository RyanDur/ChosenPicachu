import {actions, reducers} from '@components/store';
import {GamesListed, WhyMissing} from '../lichess';

export type OnlineGames = {readonly player: string} & (
  | {readonly type: 'asking'}
  | {readonly type: 'listed'; readonly games: GamesListed; readonly askedAt: number}
  | {readonly type: 'notListed'; readonly why: WhyMissing}
);

export type OnlineGamesChange = {readonly player: string} & (
  | {readonly type: 'asked'}
  | {readonly type: 'listed'; readonly games: GamesListed; readonly askedAt: number}
  | {readonly type: 'notListed'; readonly why: WhyMissing}
);

const asking = (player: string): OnlineGames => ({type: 'asking', player});

const reduce = reducers.from<OnlineGames, OnlineGamesChange>({
  asked: (_, {player}): OnlineGames => asking(player),
  listed: (_, {player, games, askedAt}): OnlineGames => ({type: 'listed', player, games, askedAt}),
  notListed: (_, {player, why}): OnlineGames => ({type: 'notListed', player, why})
});

const change = actions.creatorsOf<OnlineGamesChange>();

const asked = change('asked');
const listed = change('listed');
const notListed = change('notListed');

const about = (online: OnlineGames, player: string): OnlineGames =>
  online.player === player ? online : asking(player);

export const onlineGames = {asking, reduce, asked, listed, notListed, about};
