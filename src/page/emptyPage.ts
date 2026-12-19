import type {Page} from './ThePage';

export const emptyPage: Page = {
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
  origin: '',
  location: {search: ''},
  localStorage: {length: 0, key: () => null, getItem: () => null, setItem: () => undefined, removeItem: () => undefined}
};
