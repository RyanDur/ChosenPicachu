import {maybe} from '@ryandur/sand';
import {store} from '@components/store';
import type {Page} from '@page/pageWindow';

type Entries = ReadonlyMap<string, string>;

type StorageChange = {readonly key: string; readonly oldValue: string | null; readonly newValue: string | null};

export type BrowserStorage = {
  readonly opened: (listener?: {readonly tells: (written: StorageChange) => void}) => Page['localStorage'];
  readonly loses: (key: string) => void;
  readonly fillsUp: () => void;
  readonly hasRoomAgain: () => void;
};

const room = 5_000_000;

const filler = 'filler';

const taken = (entries: Entries): number =>
  [...entries].reduce((sum, [key, text]) => sum + key.length + text.length, 0);

const without = (entries: Entries, gone: string): Entries => new Map([...entries].filter(([key]) => key !== gone));

export const browserStorage = (): BrowserStorage => {
  const kept = store<Entries, Entries>({slice: {initial: new Map(), reduce: (_, next) => next}});
  const textAt = (key: string): string | null => maybe(kept.state.get(key)).orNull();
  const loses = (key: string): void => kept.dispatch(without(kept.state, key));
  const holds = (key: string, text: string): void => {
    const next = new Map([...kept.state, [key, text]]);
    if (taken(next) > room) throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
    kept.dispatch(next);
  };

  return {
    opened: ({tells} = {tells: () => undefined}) => {
      const tellsWhatChanged = (key: string, write: () => void): void => {
        const oldValue = textAt(key);
        write();
        const newValue = textAt(key);
        if (oldValue !== newValue) tells({key, oldValue, newValue});
      };
      return {
        get length() {
          return kept.state.size;
        },
        key: at => maybe([...kept.state.keys()][at]).orNull(),
        getItem: textAt,
        setItem: (key, text) => tellsWhatChanged(key, () => holds(key, text)),
        removeItem: key => tellsWhatChanged(key, () => loses(key))
      };
    },
    loses,
    fillsUp: () => {
      const others = without(kept.state, filler);
      const left = Math.max(0, room - taken(others) - filler.length);
      kept.dispatch(new Map([...others, [filler, 'x'.repeat(left)]]));
    },
    hasRoomAgain: () => loses(filler)
  };
};
