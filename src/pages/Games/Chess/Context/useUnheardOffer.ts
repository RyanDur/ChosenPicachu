import {useEffect} from 'react';
import {not} from '@ryandur/sand';
import {draws} from './draws';
import {OpenGame, OpenGameStore} from './openGame';
import {openGameChange} from './openGameChange';

const longestWaitInMilliseconds = 5000;

export const useUnheardOffer = (store: OpenGameStore, open: OpenGame, isBehind: boolean): void => {
  const isWaitedFor = draws.isUnheard(open.draws) && not(isBehind);

  useEffect(() => {
    if (not(isWaitedFor)) return undefined;
    const wait = setTimeout(() => store.dispatch(openGameChange.offerUnheard()), longestWaitInMilliseconds);
    return () => clearTimeout(wait);
  }, [isWaitedFor, store]);
};
