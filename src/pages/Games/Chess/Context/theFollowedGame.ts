import {createContext} from 'react';
import {GameNews} from '../lichess';
import {Unanswered, WhyBehind} from './following';

export type TheFollowedGame = {
  readonly isOnLichess: boolean;
  readonly position?: Extract<GameNews, {type: 'position'}>;
  readonly unanswered: Unanswered;
  readonly behind?: WhyBehind;
};

export const TheFollowedGame = createContext<TheFollowedGame>({
  isOnLichess: false, unanswered: 'asking'
});
