import {useEffect} from 'react';
import {has, not} from '@ryandur/sand';
import {draws} from './draws';
import {OpenGame, OpenGameStore} from './openGame';
import {openGameChange} from './openGameChange';

const longestWaitInMilliseconds = 5000;

export const useUnheardDraw = (store: OpenGameStore, open: OpenGame, isBehind: boolean): void => {
  const isWaitedFor = has(draws.unheard(open.draws)) && not(isBehind);

  useEffect(() => {
    if (not(isWaitedFor)) return undefined;
    const wait = setTimeout(() => store.dispatch(openGameChange.drawUnheard()), longestWaitInMilliseconds);
    return () => clearTimeout(wait);
  }, [isWaitedFor, store]);
};
