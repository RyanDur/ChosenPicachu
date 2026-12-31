import {usePlayer} from '@components/lichess';
import {useOpenGame} from '../../game/openGame';
import {gameWords} from '../../gameWords';

export const useSeats = () => {
  const {kind} = useOpenGame();
  const {signedInAs} = usePlayer();
  return gameWords.seats(kind, signedInAs().orElse('You'));
};
