import {useNewGame} from '../../chessAddress';
import {Against, againstWhom} from './againstWhom';
import {useNewGameFriend} from './useNewGameFriend';

export const useAgainst = (): Against => againstWhom.of(useNewGame().players, useNewGameFriend().friend);
