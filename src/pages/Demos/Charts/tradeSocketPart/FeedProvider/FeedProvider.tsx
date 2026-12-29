import {FC, PropsWithChildren, useEffect, useEffectEvent, useReducer} from 'react';
import {not} from '@ryandur/sand';
import {useHydration} from '@components';
import {useControls} from '../../../readerSettings/useControls';
import {feed} from '../feed';
import {FeedContext} from '../feedContext';
import {useOpeningMessageCount} from './useOpeningMessageCount';

export const FeedProvider: FC<PropsWithChildren> = ({children}) => {
  const {connection, checksWritten} = useControls();
  const hydrated = useHydration();
  const arriving = useReducer(feed.reduce, {count: useOpeningMessageCount(), checksWritten}, feed.startingWith);
  const [, dispatch] = arriving;
  const arrived = useEffectEvent(() => dispatch(feed.messageArrived({checksWritten})));
  useEffect(() => {
    if (not(hydrated)) return undefined;
    dispatch(feed.connectionChanged({connection}));
    if (connection === 'closed') return undefined;
    const ticking = setInterval(arrived, feed.arrivesEveryMilliseconds);
    return () => clearInterval(ticking);
  }, [hydrated, connection, dispatch]);
  return <FeedContext.Provider value={arriving}>{children}</FeedContext.Provider>;
};
