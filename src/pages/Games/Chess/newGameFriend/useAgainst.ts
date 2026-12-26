import {useNewGame} from '../useNewGame';
import {Against, against} from './against';
import {useNewGameFriend} from './useNewGameFriend';

export const useAgainst = (): Against => against.of(useNewGame().players, useNewGameFriend().friend);
