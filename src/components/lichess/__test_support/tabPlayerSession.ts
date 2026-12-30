import {environment} from '@transport';
import type {Tab} from '@__test_support/freshBrowser';
import {tabStorageNews} from '@__test_support/tabStorageNews';
import {playerSession, type PlayerSession} from '../playerSession';

export const tabPlayerSession = (tab: Tab): PlayerSession =>
  playerSession(tab, tabStorageNews(tab), {lichess: environment.lichessDomain, returnTo: 'https://site.test/games'});
