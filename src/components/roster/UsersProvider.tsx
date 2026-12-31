import {FC, PropsWithChildren, useEffect, useEffectEvent, useState, useSyncExternalStore} from 'react';
import {HTTPError, errorPhrases, Workers} from '@transport';
import {maybe} from '@ryandur/sand';
import {CalendarDay} from '@components/dates';
import {usersApi, usersWorker} from './usersServer';
import {serverSync} from './serverSync';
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
  readonly usersDomain: string;
  readonly dayOf: (moment: number) => CalendarDay;
  readonly after: (milliseconds: number, run: () => void) => () => void;
  readonly workers?: Workers;
  readonly onSaved: () => void;
  readonly noticeOf: (sentence: string) => Notice;
};

type UsersProviderProps = PropsWithChildren<{readonly needs: RosterNeeds}>;

const said = errorPhrases.with('the users server');

export const UsersProvider: FC<UsersProviderProps> = ({needs, children}) => {
  const {usersDomain, dayOf, after, workers} = needs;
  const [store] = useState(() =>
    usersStore(serverSync(usersApi({usersDomain, dayOf}), error => needs.noticeOf(said(error)).raise())));
  const state = useSyncExternalStore(store.subscribe, () => store.state, () => usersSlice.initial);
  const saved = useEffectEvent(() => needs.onSaved());
  const unreachableNotice = useEffectEvent(() => needs.noticeOf(said(HTTPError.NETWORK_ERROR)));

  useEffect(() => store.onSaved(() => saved()), [store]);

  useEffect(() => {
    const unreachable = unreachableNotice();
    const stopWatching = usersWorker.reach({workers: maybe(workers), after}, {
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
  }, [store, workers, after]);

  return <UsersContext.Provider value={{state, dispatch: store.dispatch}}>
    {children}
  </UsersContext.Provider>;
};
