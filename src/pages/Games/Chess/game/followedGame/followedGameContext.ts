import {createContext} from 'react';
import {Chat, GameNews} from '@components/lichess/followedGame';
import {Refused, Unanswered, WhyBehind} from './following';

export type FollowedGame = {
  readonly isOnLichess: boolean;
  readonly position?: Extract<GameNews, {type: 'position'}>;
  readonly chat?: Chat;
  readonly unanswered: Unanswered;
  readonly refused?: Refused;
  readonly behind?: WhyBehind;
  readonly isFollowedInAnotherTab: boolean;
};

export const FollowedGameContext = createContext<FollowedGame>({
  isOnLichess: false, unanswered: 'asking', isFollowedInAnotherTab: false
});
