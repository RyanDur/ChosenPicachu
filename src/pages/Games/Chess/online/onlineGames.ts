import {GamesListed, WhyNotListed} from '../lichess';

export type WhyMissing = Exclude<WhyNotListed, 'signedOut' | 'signInEnded'>;

export type OnlineGames = {readonly player: string} & (
  | {readonly type: 'asking'}
  | {readonly type: 'listed'; readonly games: GamesListed}
  | {readonly type: 'notListed'; readonly why: WhyMissing}
);

export const onlineGames = {
  asking: (player: string): OnlineGames => ({type: 'asking', player}),
  listed: (player: string, games: GamesListed): OnlineGames => ({type: 'listed', player, games}),
  notListed: (player: string, why: WhyMissing): OnlineGames => ({type: 'notListed', player, why})
};
