import {useFollowedGame} from './followedGame';
import {useOpenGame} from './openGame';

export const useHasCaughtUp = (): boolean => {
  const {hasHeardFromLichess} = useOpenGame();
  const {isFollowedInAnotherTab} = useFollowedGame();
  return hasHeardFromLichess || isFollowedInAnotherTab;
};
