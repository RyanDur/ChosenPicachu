import {unions} from '@components/unions';
import {GamesListed, WhyNotListed} from '../lichess';

export type WhyMissing = Exclude<WhyNotListed, 'signedOut' | 'signInEnded'>;

export type OnlineGames = {readonly player: string} & (
  | {readonly type: 'asking'}
  | {readonly type: 'listed'; readonly games: GamesListed}
  | {readonly type: 'notListed'; readonly why: WhyMissing}
);

export type OnlineGamesChange = {readonly player: string} & (
  | {readonly type: 'listed'; readonly games: GamesListed}
  | {readonly type: 'notListed'; readonly why: WhyMissing}
);

const asking = (player: string): OnlineGames => ({type: 'asking', player});

const reduce = (_: OnlineGames, change: OnlineGamesChange): OnlineGames => unions.caseOf(change, 'type', {
  listed: ({player, games}): OnlineGames => ({type: 'listed', player, games}),
  notListed: ({player, why}): OnlineGames => ({type: 'notListed', player, why})
});

const listed = (player: string, games: GamesListed): OnlineGamesChange => ({type: 'listed', player, games});
const notListed = (player: string, why: WhyMissing): OnlineGamesChange => ({type: 'notListed', player, why});

const about = (online: OnlineGames, player: string): OnlineGames =>
  online.player === player ? online : asking(player);

export const onlineGames = {asking, reduce, listed, notListed, about};
