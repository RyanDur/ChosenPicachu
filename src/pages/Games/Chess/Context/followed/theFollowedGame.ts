import {createContext} from 'react';
import {Chat, GameNews} from '../../lichess';
import {Refused, Unanswered, WhyBehind} from './following';

export type TheFollowedGame = {
  readonly isOnLichess: boolean;
  readonly position?: Extract<GameNews, {type: 'position'}>;
  readonly chat?: Chat;
  readonly unanswered: Unanswered;
  readonly refused?: Refused;
  readonly behind?: WhyBehind;
  readonly isFollowedInAnotherTab: boolean;
};

export const TheFollowedGame = createContext<TheFollowedGame>({
  isOnLichess: false, unanswered: 'asking', isFollowedInAnotherTab: false
});
