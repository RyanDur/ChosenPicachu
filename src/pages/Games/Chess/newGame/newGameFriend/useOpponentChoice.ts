import {useNewGame} from '../../chessAddress';
import {OpponentChoice, opponentChoice} from './opponentChoice';
import {useNewGameFriend} from './useNewGameFriend';

export const useOpponentChoice = (): OpponentChoice =>
  opponentChoice.of(useNewGame().players, useNewGameFriend().friend);
