import {createContext} from 'react';
import {LagReason} from '@components/lichess';
import {Chat, PositionNews} from '@components/lichess/followedGame';
import {AnswerStanding, GameRefusal} from './followedGameState';

export type FollowedGame = {
  readonly isOnLichess: boolean;
  readonly position?: PositionNews;
  readonly chat?: Chat;
  readonly unanswered: AnswerStanding;
  readonly refused?: GameRefusal;
  readonly behind?: LagReason;
  readonly isFollowedInAnotherTab: boolean;
};

export const FollowedGameContext = createContext<FollowedGame>({
  isOnLichess: false, unanswered: 'asking', isFollowedInAnotherTab: false
});
