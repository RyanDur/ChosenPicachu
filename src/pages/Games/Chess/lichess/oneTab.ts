import {asyncResult, maybe} from '@ryandur/sand';

type Locks = Pick<LockManager, 'request'>;

type Follow = () => () => void;

const inTurn = (locks: Locks, game: string, follow: Follow): () => void => {
  const leaving = new AbortController();
  // a lock is held until a promise settles, and a writer's `closed` settles when the tab closes it
  const turn = new WritableStream().getWriter();
  leaving.signal.addEventListener('abort', () => void turn.close());
  asyncResult(locks.request(`chess-game:${game}`, {signal: leaving.signal}, () => {
    leaving.signal.addEventListener('abort', follow());
    return turn.closed;
  }));
  return () => leaving.abort();
};

// a browser gives a page served over plain http no locks
const follows = ({locks, game}: {readonly locks?: Locks; readonly game: string}, follow: Follow): () => void =>
  maybe(locks).either(held => inTurn(held, game, follow), follow);

export const oneTab = {follows};
