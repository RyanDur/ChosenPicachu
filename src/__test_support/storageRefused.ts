import {store} from '@components/store';
import type {Tab} from './freshBrowser';

const refused = (): never => {
  throw new DOMException('The operation is insecure.', 'SecurityError');
};

export const storageRefused = {
  altogether: (tab: Tab): Tab => ({
    ...tab,
    get localStorage() {
      return refused();
    },
    get sessionStorage() {
      return refused();
    }
  }),
  onTheComputer: (tab: Tab): Tab => ({
    ...tab,
    get localStorage() {
      return refused();
    }
  }),
  atFirst: (tab: Tab): Tab => {
    const asked = store<boolean, boolean>({slice: {initial: false, reduce: (_, next) => next}});
    return {
      ...tab,
      get localStorage() {
        if (asked.state) return tab.localStorage;
        asked.dispatch(true);
        return refused();
      }
    };
  },
  whenRemoving: (tab: Tab): Tab => ({
    ...tab,
    localStorage: {
      get length() {
        return tab.localStorage.length;
      },
      key: tab.localStorage.key,
      getItem: tab.localStorage.getItem,
      setItem: tab.localStorage.setItem,
      removeItem: refused
    }
  }),
  whenWriting: (tab: Tab): Tab => ({
    ...tab,
    localStorage: {
      get length() {
        return tab.localStorage.length;
      },
      key: tab.localStorage.key,
      getItem: tab.localStorage.getItem,
      setItem: refused,
      removeItem: tab.localStorage.removeItem
    }
  })
};
