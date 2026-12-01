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
  let savedListeners: readonly (() => void)[] = [];
  const saved = (): void => savedListeners.forEach(listener => listener());
  listening.forEach(listen => held.subscribe(listen(saved)));
  return Object.freeze({
    get state() {
      return held.state;
    },
    dispatch: held.dispatch,
    subscribe: held.subscribe,
    onSaved: (listener: () => void) => {
      savedListeners = [...savedListeners, listener];
      return () => {
        savedListeners = savedListeners.filter(heard => heard !== listener);
      };
    }
  });
};
