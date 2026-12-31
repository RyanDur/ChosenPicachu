import {useEffect} from 'react';
import {maybe} from '@ryandur/sand';
import {usePageTime} from '@page/pageTime';
import {usePage} from '@page/pageWindow';
import {gameClock} from './gameClock';
import {OpenGame} from './openGame';
import {openGameChange} from './openGameChange';
import {OpenGameStore} from './openGameStore';

export const useRunningClock = (store: OpenGameStore, {clock, played}: OpenGame): void => {
  const page = usePage();
  const time = usePageTime();

  useEffect(() => maybe(clock)
    .mBind(running => gameClock.nextSecondMilliseconds(running, played))
    .map(milliseconds => time.after(milliseconds, () => store.dispatch(openGameChange.timePassed({at: time.now()}))))
    .orElse(() => undefined), [clock, played, store, time]);

  useEffect(() => {
    const enters = (): void => store.dispatch(openGameChange.entered({at: time.now()}));
    const exits = (): void => store.dispatch(openGameChange.exited({at: time.now()}));
    const hides = (): void => {
      if (page.document.visibilityState === 'hidden') store.dispatch(openGameChange.pageHidden({at: time.now()}));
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
  }, [page, store, time]);
};
