import {useEffect} from 'react';
import {maybe} from '@ryandur/sand';
import {usePage} from '@page/pageWindow';
import {gameClock} from './gameClock';
import {OpenGame} from './openGame';
import {openGameChange} from './openGameChange';
import {OpenGameStore} from './openGameStore';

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
    const enters = (): void => store.dispatch(openGameChange.entered({at: Date.now()}));
    const exits = (): void => store.dispatch(openGameChange.exited({at: Date.now()}));
    const hides = (): void => {
      if (page.document.visibilityState === 'hidden') store.dispatch(openGameChange.pageHidden({at: Date.now()}));
    };
    enters();
    page.addEventListener('pageshow', enters);
    page.addEventListener('pagehide', exits);
    page.addEventListener('visibilitychange', hides);
    return () => {
      page.removeEventListener('pageshow', enters);
      page.removeEventListener('pagehide', exits);
      page.removeEventListener('visibilitychange', hides);
      exits();
    };
  }, [page, store]);
};
