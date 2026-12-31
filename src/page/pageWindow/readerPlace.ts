import type {Page} from './pageContext';

export const readerPlace = {
  restoredByBrowser: ({history}: Page): void => {
    history.scrollRestoration = 'auto';
  },
  restoredByPage: ({history}: Page): void => {
    history.scrollRestoration = 'manual';
  }
};
