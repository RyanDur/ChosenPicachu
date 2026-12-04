import {Listener, store, Store} from '@components/store';
import {UsersAction} from './usersActions';
import {UsersState, usersSlice} from './usersSlice';

export type UsersStore = Store<UsersState, UsersAction> & {
  readonly onSaved: (listener: () => void) => () => void;
};
export type UsersListener = Listener<UsersState, UsersAction>;

export const usersStore = (...listening: UsersListener[]): UsersStore => {
  const held = store({slice: usersSlice});
  listening.forEach(listener => held.subscribe(listener));
  return Object.freeze({
    get state() {
      return held.state;
    },
    dispatch: held.dispatch,
    subscribe: held.subscribe,
    onSaved: (listener: () => void) => held.subscribe((_previous, _current, _dispatch, action) => {
      if (action.type === 'changeSaved') listener();
    })
  });
};
