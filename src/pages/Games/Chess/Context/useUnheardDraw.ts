import {useEffect} from 'react';
import {not} from '@ryandur/sand';
import {draws} from './draws';
import {OpenGame, OpenGameStore} from './openGame';
import {openGameChange} from './openGameChange';

const longestWaitInMilliseconds = 5000;

export const useUnheardDraw = (store: OpenGameStore, open: OpenGame, isBehind: boolean): void => {
  const isWaitedFor = draws.unheard(open.draws).map(() => true).orElse(false) && not(isBehind);

  useEffect(() => {
    if (not(isWaitedFor)) return undefined;
    const wait = setTimeout(() => store.dispatch(openGameChange.drawUnheard()), longestWaitInMilliseconds);
    return () => clearTimeout(wait);
  }, [isWaitedFor, store]);
};
