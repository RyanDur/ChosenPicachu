type Shelf = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export type LichessBrowser = Pick<Window, 'dispatchEvent'> & {
  readonly addEventListener: (type: string, listener: () => void) => void;
  readonly removeEventListener: (type: string, listener: () => void) => void;
  readonly location: Pick<Location, 'assign'>;
  readonly localStorage: Shelf;
  readonly sessionStorage: Shelf;
  readonly navigator: {readonly locks?: Pick<LockManager, 'request'>};
  readonly crypto: Pick<Crypto, 'getRandomValues'> & {readonly subtle?: Pick<SubtleCrypto, 'digest'>};
};
