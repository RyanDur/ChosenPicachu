import {useNewGame} from '../../chessAddress';
import {OpponentChoice, opponentChoice} from './opponentChoice';
import {useNewGameFriend} from './useNewGameFriend';

export const useAgainst = (): OpponentChoice => opponentChoice.of(useNewGame().players, useNewGameFriend().friend);
