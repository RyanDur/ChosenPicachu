import type {Tab} from '@__test_support/freshBrowser';
import {storageHeardIn} from '@__test_support/storageHeardIn';
import {playerSession, type PlayerSession} from '../playerSession';

export const sessionHeldBy = (tab: Tab): PlayerSession => playerSession(tab, storageHeardIn(tab));
