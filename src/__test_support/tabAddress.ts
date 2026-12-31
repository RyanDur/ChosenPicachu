import {store} from '@components/store';
import type {Page} from '@page/pageWindow';

export type TabAddress = Pick<Page, 'location'> & {
  readonly arrivesAt: (address: string) => void;
  readonly cameThrough: () => readonly string[];
  readonly wentTo: () => readonly string[];
};

export const tabAddress = (origin: string): TabAddress => {
  const address = store<string, string>({slice: {initial: '/', reduce: (_, next) => next}});
  const trail = store<readonly string[], string>({
    slice: {initial: [], reduce: (past, next) => past[past.length - 1] === next ? past : [...past, next]}
  });
  const sentTo = store<readonly string[], string>({slice: {initial: [], reduce: (gone, next) => [...gone, next]}});

  return {
    arrivesAt: at => {
      address.dispatch(at);
      trail.dispatch(at);
    },
    cameThrough: () => trail.state,
    wentTo: () => sentTo.state,
    location: {
      get search() {
        return new URL(address.state, origin).search;
      },
      assign: to => sentTo.dispatch(String(to))
    }
  };
};
