import {FC, PropsWithChildren, useEffect, useState, useSyncExternalStore} from 'react';
import {useNavigate} from 'react-router';
import {bannerChange, useBannerDispatch} from '@banners';
import {HTTPError, trouble} from '@transport';
import {useEnvironment} from '@environment';
import {maybe, not} from '@ryandur/sand';
import {usersApi} from './usersApi';
import {syncing} from './syncing';
import {usersActions} from './usersActions';
import {usersSlice} from './usersSlice';
import {usersStore} from './usersStore';
import {usersContexts} from './usersContexts';
import {usersServing} from './usersServing';
import {useAddingPlaces} from './useAddingPlaces';

export const UsersProvider: FC<PropsWithChildren> = ({children}) => {
  const navigate = useNavigate();
  const dispatchBanner = useBannerDispatch();
  const {workers} = useEnvironment();
  const {adding} = useAddingPlaces();
  const [saveLanded, setSaveLanded] = useState(false);
  const [store] = useState(() => usersStore(syncing(
    usersApi,
    () => setSaveLanded(true),
    error => dispatchBanner(bannerChange.raised(trouble.with('the users server')(error)))
  )));
  const state = useSyncExternalStore(store.subscribe, () => store.state, () => usersSlice.initial);

  useEffect(() => {
    if (not(saveLanded)) return;
    setSaveLanded(false);
    void navigate(adding);
  }, [saveLanded, adding, navigate]);

  useEffect(() => {
    const unreachableBanner = bannerChange.raised(trouble.with('the users server')(HTTPError.NETWORK_ERROR));
    const stopWatching = usersServing.reach(maybe(workers), {
      reached: () => {
        dispatchBanner(bannerChange.withdrawn(unreachableBanner.banner.message));
        store.dispatch(usersActions.opened());
      },
      unreachable: () => {
        dispatchBanner(unreachableBanner);
        store.dispatch(usersActions.serverUnreachable());
      }
    });
    return () => {
      stopWatching();
      dispatchBanner(bannerChange.lowered(unreachableBanner.banner.id));
    };
  }, [store, dispatchBanner, workers]);

  return <usersContexts.State.Provider value={{state, dispatch: store.dispatch}}>
    {children}
  </usersContexts.State.Provider>;
};
