import {useEffect} from 'react';
import {maybe} from '@ryandur/sand';
import {usePage} from '@page';
import {gameClock} from './gameClock';
import {OpenGame, OpenGameStore} from './openGame';
import {openGameChange} from './openGameChange';

export const useRunningClock = (store: OpenGameStore, {clock, played}: OpenGame): void => {
  const page = usePage();

  useEffect(() => {
    const next = maybe(clock)
      .mBind(running => gameClock.millisecondsToTheNextSecond(running, played))
      .map(milliseconds => setTimeout(() => store.dispatch(openGameChange.timePassed(Date.now())), milliseconds))
      .orElse(undefined);
    return () => clearTimeout(next);
  }, [clock, played, store]);

  useEffect(() => {
    const resumes = (): void => store.dispatch(openGameChange.clockResumed(Date.now()));
    const leaves = (): void => store.dispatch(openGameChange.pageLeft(Date.now()));
    resumes();
    page.addEventListener('pageshow', resumes);
    page.addEventListener('pagehide', leaves);
    return () => {
      page.removeEventListener('pageshow', resumes);
      page.removeEventListener('pagehide', leaves);
      leaves();
    };
  }, [page, store]);
};
