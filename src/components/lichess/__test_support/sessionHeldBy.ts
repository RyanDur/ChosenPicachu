import type {Tab} from '@__test_support/freshBrowser';
import {storageHeardIn} from '@__test_support/storageHeardIn';
import {playerSignIn, type PlayerSignIn} from '../playerSignIn';

export const sessionHeldBy = (tab: Tab): PlayerSignIn => playerSignIn(tab, storageHeardIn(tab));
