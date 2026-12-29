import type {Tab} from '@__test_support/freshBrowser';
import {playerSignIn, type PlayerSignIn} from '../playerSignIn';

export const signInHeldBy = (tab: Tab): PlayerSignIn => playerSignIn(tab, tell => {
  tab.addEventListener('storage', tell);
  return () => tab.removeEventListener('storage', tell);
});
