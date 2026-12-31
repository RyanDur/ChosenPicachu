import {has, not} from '@ryandur/sand';
import {chessPlaces, useBoardId} from '../chessAddress';
import {useFollowedGame} from '../game/followedGame';
import {useKeptGames} from '../keptGames';

export const useBoardPresence = (): boolean => {
  const asked = useBoardId();
  const {isKept} = useKeptGames();
  const {isOnLichess, position, refused} = useFollowedGame();
  const isRefused = isOnLichess && has(refused);
  return asked === chessPlaces.newGame || has(position) || isKept(asked) && not(isRefused);
};
