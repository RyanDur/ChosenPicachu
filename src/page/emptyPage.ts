import type {Page} from './ThePage';

export const emptyPage: Page = {
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
  dispatchEvent: () => true,
  origin: '',
  location: {search: '', assign: () => undefined},
  localStorage: {
    length: 0,
    key: () => null,
    getItem: () => null,
    setItem: () => undefined,
    removeItem: () => undefined
  },
  sessionStorage: {getItem: () => null, setItem: () => undefined, removeItem: () => undefined},
  crypto: {}
};
