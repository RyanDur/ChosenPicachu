import {FC, PropsWithChildren, useEffect, useEffectEvent, useState, useSyncExternalStore} from 'react';
import {HTTPError, trouble, Workers} from '@transport';
import {maybe} from '@ryandur/sand';
import {usersApi} from './usersApi';
import {usersServing} from './usersServing';
import {syncing} from './syncing';
import {usersActions} from './usersActions';
import {usersSlice} from './usersSlice';
import {usersStore} from './usersStore';
import {UsersContext} from './usersContext';

export type Notice = {
  readonly raise: () => void;
  readonly lower: () => void;
  readonly withdrawAllAlike: () => void;
};

type RosterNeeds = {
  readonly workers?: Workers;
  readonly onSaved: () => void;
  readonly noticeOf: (sentence: string) => Notice;
};

type UsersProviderProps = PropsWithChildren<{readonly needs: RosterNeeds}>;

const said = trouble.with('the users server');

export const UsersProvider: FC<UsersProviderProps> = ({needs, children}) => {
  const {workers} = needs;
  const [store] = useState(() => usersStore(syncing(usersApi, error => needs.noticeOf(said(error)).raise())));
  const state = useSyncExternalStore(store.subscribe, () => store.state, () => usersSlice.initial);
  const saved = useEffectEvent(() => needs.onSaved());
  const unreachableNotice = useEffectEvent(() => needs.noticeOf(said(HTTPError.NETWORK_ERROR)));

  useEffect(() => store.onSaved(() => saved()), [store]);

  useEffect(() => {
    const unreachable = unreachableNotice();
    const stopWatching = usersServing.reach(maybe(workers), {
      reached: () => {
        unreachable.withdrawAllAlike();
        store.dispatch(usersActions.opened());
      },
      unreachable: () => {
        unreachable.raise();
        store.dispatch(usersActions.serverNotReached());
      }
    });
    return () => {
      stopWatching();
      unreachable.lower();
    };
  }, [store, workers]);

  return <UsersContext.Provider value={{state, dispatch: store.dispatch}}>
    {children}
  </UsersContext.Provider>;
};
