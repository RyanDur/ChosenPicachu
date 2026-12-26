import type {Page} from './ThePage';

export const emptyPage: Page = {
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
  dispatchEvent: () => true,
  origin: '',
  matchMedia: () => ({matches: false, addEventListener: () => undefined, removeEventListener: () => undefined}),
  document: {activeElement: null, visibilityState: 'visible'},
  getComputedStyle: () => ({getPropertyValue: () => ''}),
  location: {search: '', assign: () => undefined},
  localStorage: {
    length: 0,
    key: () => null,
    getItem: () => null,
    setItem: () => undefined,
    removeItem: () => undefined
  },
  sessionStorage: {getItem: () => null, setItem: () => undefined, removeItem: () => undefined},
  navigator: {},
  crypto: {getRandomValues: bytes => bytes}
};
