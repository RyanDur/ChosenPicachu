import {FC, PropsWithChildren, useEffect, useReducer} from 'react';
import {not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {useControls} from '../../Controls';
import {feed} from './feed';
import {feeding} from './feeding';
import {useFeedStart} from './useFeedStart';

export const FeedProvider: FC<PropsWithChildren> = ({children}) => {
  const {connection} = useControls();
  const hydrated = useHydrated();
  const arriving = useReducer(feed.reduce, useFeedStart(), feed.startingWith);
  const [, dispatch] = arriving;
  useEffect(() => {
    if (not(hydrated)) return undefined;
    dispatch(feed.connectionChanged(connection));
    if (connection === 'closed') return undefined;
    const ticking = setInterval(() => dispatch(feed.messageArrived()), feed.arrivesEveryMilliseconds);
    return () => clearInterval(ticking);
  }, [hydrated, connection, dispatch]);
  return <feeding.Provider value={arriving}>{children}</feeding.Provider>;
};
