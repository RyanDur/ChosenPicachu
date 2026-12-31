import {Slice} from './slices';

export type Listener<State, Action> =
  (previous: State, current: () => State, dispatch: (action: Action) => void, action: Action) => void;

export type Store<State, Action> = {
  readonly state: State;
  readonly dispatch: (action: Action) => void;
  readonly subscribe: (listener: Listener<State, Action>) => () => void;
};

export type Middleware<State, Action> =
  (api: Pick<Store<State, Action>, 'state' | 'dispatch'>) =>
    (next: Store<State, Action>['dispatch']) =>
      Store<State, Action>['dispatch'];

type StoreContents<State, Action> = {
  readonly state: State;
  readonly listeners: readonly Listener<State, Action>[];
};

type StoreOptions<State, Action> = {
  readonly slice: Slice<State, Action>;
  readonly middleware?: readonly Middleware<State, Action>[];
};

export const store = <State, Action>(
  {slice: {initial, reduce: reducer}, middleware = []}: StoreOptions<State, Action>
): Store<State, Action> => {
  // eslint-disable-next-line no-restricted-syntax -- the store is the one module that holds state between events
  let held: StoreContents<State, Action> = {state: initial, listeners: []};
  const keep = (next: StoreContents<State, Action>): void => {
    // eslint-disable-next-line no-restricted-syntax -- the store's one write
    held = next;
  };
  const current = (): State => held.state;
  const hold = (state: State, action: Action): void => {
    const previous = held.state;
    keep({...held, state});
    held.listeners.forEach(listener => listener(previous, current, dispatchThroughMiddleware, action));
  };

  const api: Pick<Store<State, Action>, 'state' | 'dispatch'> = {
    get state() {
      return held.state;
    },
    dispatch: action => dispatchThroughMiddleware(action)
  };
  const reduce = (action: Action): void => hold(reducer(held.state, action), action);
  const dispatchThroughMiddleware = middleware.reduceRight((next, wrapper) => wrapper(api)(next), reduce);

  return Object.freeze({
    get state() {
      return held.state;
    },
    dispatch: dispatchThroughMiddleware,
    subscribe: (listener: Listener<State, Action>) => {
      keep({...held, listeners: [...held.listeners, listener]});
      return () => {
        keep({...held, listeners: held.listeners.filter(heard => heard !== listener)});
      };
    }
  });
};
