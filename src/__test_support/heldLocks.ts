import type {Page} from '@page';

type Locks = NonNullable<Page['navigator']['locks']>;

type Granted = (lock: Lock | null) => unknown;

const isGranted = (asked: unknown): asked is Granted => typeof asked === 'function';

// another tab holds every lock until `letGo`, and jsdom has no locks of its own; a browser grants one a moment later
export const heldLocks = () => {
  const waiting: (() => void)[] = [];
  const locks: Locks = {
    request: (name: string, options: object, granted?: unknown) => {
      if (isGranted(granted) && 'ifAvailable' in options) setTimeout(() => void granted(null));
      else if (isGranted(granted)) waiting.push(() => void granted({name, mode: 'exclusive'}));
      return new Promise<never>(() => undefined);
    }
  };
  return {locks, letGo: (): void => waiting.splice(0).forEach(grant => void setTimeout(grant))};
};
