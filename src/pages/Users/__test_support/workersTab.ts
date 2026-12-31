import {freshBrowser, Tab} from '@__test_support/freshBrowser';
import {WatchedWorkers} from '@components/roster/__test_support';
import type {Workers} from '@transport';

type LentLater = {
  readonly tab: Tab;
  readonly lend: (watched: WatchedWorkers) => void;
};

export const workersTab = {
  of: ({workers}: WatchedWorkers): Tab => freshBrowser({navigator: {serviceWorker: workers}}).tab(),
  none: (): Tab => freshBrowser({navigator: {}}).tab(),
  lentLater: (): LentLater => {
    let lent: {readonly workers?: Workers} = {};
    return {
      tab: freshBrowser({
        navigator: {
          get serviceWorker() {
            return lent.workers;
          }
        }
      }).tab(),
      lend: ({workers}) => {
        lent = {workers};
      }
    };
  }
};
