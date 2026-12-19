import type {Page} from './ThePage';

export const emptyPage: Page = {
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
  origin: '',
  location: {search: ''},
  document: {activeElement: null}
};
