import {not} from '@ryandur/sand';
import {draws} from '../draws';
import {OpenGame} from './openGame';
import {openGameChange} from './openGameChange';
import {OpenGameStore} from './openGameStore';
import {useWaitForLichess} from '../useWaitForLichess';

export const useUnheardDraw = (store: OpenGameStore, open: OpenGame, isBehind: boolean): void => {
  const isWaitedFor = draws.unheard(open.draws).map(() => true).orElse(false) && not(isBehind);
  useWaitForLichess(isWaitedFor, () => store.dispatch(openGameChange.drawUnheard()));
};
