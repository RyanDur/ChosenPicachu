import {unions} from '@components/unions';
import {GamesListed, WhyNotListed} from '../lichess';

export type WhyMissing = Exclude<WhyNotListed, 'signedOut' | 'signInEnded'>;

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

const reduce = (_: OnlineGames, change: OnlineGamesChange): OnlineGames => unions.caseOf(change, 'type', {
  asked: ({player}): OnlineGames => asking(player),
  listed: ({player, games, askedAt}): OnlineGames => ({type: 'listed', player, games, askedAt}),
  notListed: ({player, why}): OnlineGames => ({type: 'notListed', player, why})
});

const asked = (player: string): OnlineGamesChange => ({type: 'asked', player});
const listed = (player: string, games: GamesListed, askedAt: number): OnlineGamesChange =>
  ({type: 'listed', player, games, askedAt});
const notListed = (player: string, why: WhyMissing): OnlineGamesChange => ({type: 'notListed', player, why});

const about = (online: OnlineGames, player: string): OnlineGames =>
  online.player === player ? online : asking(player);

export const onlineGames = {asking, reduce, asked, listed, notListed, about};
