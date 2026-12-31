import {asyncResult, Maybe, maybe} from '@ryandur/sand';
import {Workers} from '@transport';
import {usersServer} from './usersServer';

export type ReachHandlers = {
  readonly reached: () => void;
  readonly unreachable: () => void;
};

type WorkerNeeds = {
  readonly workers: Maybe<Workers>;
  readonly after: (milliseconds: number, run: () => void) => () => void;
};

type UsersWorker = {
  reach: (needs: WorkerNeeds, handlers: ReachHandlers) => () => void;
};

const patienceMilliseconds = 10_000;
const script = `${import.meta.env.BASE_URL}${usersServer.script}`;
const unwatched = (): void => undefined;

const askedToClaim = (workers: Workers): void => {
  asyncResult(workers.ready)
    .onSuccess(({active}) => maybe(active).map(worker => worker.postMessage(usersServer.loadedUncontrolled)));
};

const watchedForControl = (
  workers: Workers, after: WorkerNeeds['after'], {reached, unreachable}: ReachHandlers
): () => void => {
  const watch = new AbortController();
  const reported = new AbortController();
  const unreachableOnce = (): void => {
    if (reported.signal.aborted) return;
    reported.abort();
    unreachable();
  };
  const stopWaiting = after(patienceMilliseconds, unreachableOnce);
  const stopWatching = (): void => {
    stopWaiting();
    watch.abort();
  };
  const ended = (outcome: () => void) => (): void => {
    if (watch.signal.aborted) return;
    stopWatching();
    outcome();
  };
  workers.addEventListener('controllerchange', ended(reached), {signal: watch.signal});
  asyncResult(workers.register(script))
    .onSuccess(() => maybe(workers.controller).either(ended(reached), () => askedToClaim(workers)))
    .onFailure(ended(unreachableOnce));
  return stopWatching;
};

const reachedAtOnce = ({reached}: ReachHandlers): () => void => {
  reached();
  return unwatched;
};

const unreachableAtOnce = ({unreachable}: ReachHandlers): () => void => {
  unreachable();
  return unwatched;
};

export const usersWorker: UsersWorker = {
  reach: ({workers, after}, handlers) => workers.either(
    container => maybe(container.controller)
      .either(() => reachedAtOnce(handlers), () => watchedForControl(container, after, handlers)),
    () => unreachableAtOnce(handlers))
};
