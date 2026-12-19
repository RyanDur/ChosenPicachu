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
  })
};
