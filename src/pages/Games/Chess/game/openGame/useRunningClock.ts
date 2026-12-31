import {useEffect} from 'react';
import {maybe} from '@ryandur/sand';
import {usePage} from '@page/pageWindow';
import {gameClock} from './gameClock';
import {OpenGame, OpenGameStore} from './openGame';
import {openGameChange} from './openGameChange';

export const useRunningClock = (store: OpenGameStore, {clock, played}: OpenGame): void => {
  const page = usePage();

  useEffect(() => {
    const next = maybe(clock)
      .mBind(running => gameClock.nextSecondMilliseconds(running, played))
      .map(milliseconds => setTimeout(() => store.dispatch(openGameChange.timePassed({at: Date.now()})), milliseconds))
      .orElse(undefined);
    return () => clearTimeout(next);
  }, [clock, played, store]);

  useEffect(() => {
    const resumes = (): void => store.dispatch(openGameChange.clockResumed({at: Date.now()}));
    const pauses = (): void => store.dispatch(openGameChange.clockPaused({at: Date.now()}));
    const hides = (): void => {
      if (page.document.visibilityState === 'hidden') store.dispatch(openGameChange.pageHidden({at: Date.now()}));
    };
    resumes();
    page.addEventListener('pageshow', resumes);
    page.addEventListener('pagehide', pauses);
    page.addEventListener('visibilitychange', hides);
    return () => {
      page.removeEventListener('pageshow', resumes);
      page.removeEventListener('pagehide', pauses);
      page.removeEventListener('visibilitychange', hides);
      pauses();
    };
  }, [page, store]);
};
