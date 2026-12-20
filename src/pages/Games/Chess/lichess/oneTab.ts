import {asyncResult, maybe} from '@ryandur/sand';

type Locks = Pick<LockManager, 'request'>;

type Turn = {
  readonly follow: (givesUpTheTurn: () => void) => () => void;
  readonly waits: () => void;
};

const inTurn = (locks: Locks, game: string, {follow, waits}: Turn): () => void => {
  const name = `chess-game:${game}`;
  const leaving = new AbortController();
  const turnOver = new AbortController();
  // a lock is held until a promise settles, and a writer's `closed` settles when the tab closes it
  const turn = new WritableStream().getWriter();
  turnOver.signal.addEventListener('abort', () => void turn.close());
  leaving.signal.addEventListener('abort', () => turnOver.abort());
  const taken = () => {
    if (leaving.signal.aborted) return;
    leaving.signal.addEventListener('abort', follow(() => turnOver.abort()));
    return turn.closed;
  };
  const waitsItsTurn = (): void => {
    if (leaving.signal.aborted) return;
    waits();
    asyncResult(locks.request(name, {signal: leaving.signal}, taken));
  };
  // a browser refuses a request that has both `ifAvailable` and a `signal`
  asyncResult(locks.request(name, {ifAvailable: true}, lock => maybe(lock).either(taken, waitsItsTurn)));
  return () => leaving.abort();
};

// a browser gives a page served over plain http no locks
const follows = ({locks, game}: {readonly locks?: Locks; readonly game: string}, turn: Turn): () => void =>
  maybe(locks).either(held => inTurn(held, game, turn), () => turn.follow(() => undefined));

export const oneTab = {follows};
