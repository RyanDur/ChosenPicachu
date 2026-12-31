import {maybe} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {GameList, MissingGamesReason} from '@components/lichess/listedGames';

export type OnlineGames = {readonly type: 'nobody'} | {readonly player: string} & (
  | {readonly type: 'asking'}
  | {readonly type: 'listed'; readonly games: GameList; readonly askedAt: number}
  | {readonly type: 'notListed'; readonly why: MissingGamesReason}
);

export type OnlineGamesChange = {readonly type: 'playerForgotten'} | {readonly player: string} & (
  | {readonly type: 'asked'}
  | {readonly type: 'listed'; readonly games: GameList; readonly askedAt: number}
  | {readonly type: 'notListed'; readonly why: MissingGamesReason}
);

const nobody: OnlineGames = {type: 'nobody'};

const asking = (player: string): OnlineGames => ({type: 'asking', player});

const initial = (player?: string): OnlineGames => maybe(player).map(asking).orElse(nobody);

const reduce = reducers.from<OnlineGames, OnlineGamesChange>({
  playerForgotten: (): OnlineGames => nobody,
  asked: (_, {player}): OnlineGames => asking(player),
  listed: (_, {player, games, askedAt}): OnlineGames => ({type: 'listed', player, games, askedAt}),
  notListed: (_, {player, why}): OnlineGames => ({type: 'notListed', player, why})
});

const change = actions.creatorsOf<OnlineGamesChange>();

const playerForgotten = change('playerForgotten');
const asked = change('asked');
const listed = change('listed');
const notListed = change('notListed');

const about = (online: OnlineGames, player?: string): OnlineGames =>
  online.type !== 'nobody' && online.player === player ? online : initial(player);

export const onlineGames = {nobody, initial, reduce, playerForgotten, asked, listed, notListed, about};
