import {environment} from '@transport';
import type {Tab} from '@__test_support/freshBrowser';
import {tabStorageNews} from '@__test_support/tabStorageNews';
import type {LichessTime} from '../lichessTime';
import {playerSession, type PlayerSession} from '../playerSession';

const runnersTime: LichessTime = {
  now: () => Date.now(),
  after: (milliseconds, run) => {
    const waiting = setTimeout(run, milliseconds);
    return () => clearTimeout(waiting);
  }
};

export const tabPlayerSession = (tab: Tab, time = runnersTime): PlayerSession => playerSession({
  browser: tab, hearsOfStorage: tabStorageNews(tab), time,
  lichess: environment.lichessDomain, returnTo: 'https://site.test/games'
});
