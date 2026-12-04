import {Listener, store, Store} from '@components/store';
import {UsersAction} from './usersActions';
import {UsersState, usersSlice} from './usersSlice';

export type UsersStore = Store<UsersState, UsersAction> & {
  readonly onSaved: (listener: () => void) => () => void;
};
export type UsersListener = Listener<UsersState, UsersAction>;
export type UsersListening = (saved: () => void) => UsersListener;

export const usersStore = (...listening: UsersListening[]): UsersStore => {
  const held = store({slice: usersSlice});
  const saves = store<number, 'saved'>({slice: {initial: 0, reduce: count => count + 1}});
  const saved = (): void => saves.dispatch('saved');
  listening.forEach(listen => held.subscribe(listen(saved)));
  return Object.freeze({
    get state() {
      return held.state;
    },
    dispatch: held.dispatch,
    subscribe: held.subscribe,
    onSaved: (listener: () => void) => saves.subscribe(() => listener())
  });
};
