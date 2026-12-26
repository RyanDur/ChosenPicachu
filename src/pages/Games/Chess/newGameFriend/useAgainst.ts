import {useNewGame} from '../useNewGame';
import {Against, opponent} from './opponent';
import {useNewGameFriend} from './useNewGameFriend';

export const useAgainst = (): Against => opponent.of(useNewGame().players, useNewGameFriend().friend);
