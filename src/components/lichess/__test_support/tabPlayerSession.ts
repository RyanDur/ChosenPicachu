import {environment} from '@transport';
import type {Tab} from '@__test_support/freshBrowser';
import {steppedClock} from '@__test_support/steppedClock';
import {tabStorageNews} from '@__test_support/tabStorageNews';
import type {LichessTime} from '../lichessTime';
import {playerSession, type PlayerSession} from '../playerSession';

export const tabPlayerSession = (tab: Tab, time: LichessTime = steppedClock().clock): PlayerSession => playerSession({
  browser: tab, hearsOfStorage: tabStorageNews(tab), time,
  lichess: environment.lichessDomain, returnTo: 'https://site.test/games'
});
