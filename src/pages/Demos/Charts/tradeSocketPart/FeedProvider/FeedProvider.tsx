import {FC, PropsWithChildren, useEffect, useEffectEvent, useReducer} from 'react';
import {not} from '@ryandur/sand';
import {useHydration} from '@components';
import {usePageTime} from '@page/pageTime';
import {useControls} from '../../../readerSettings/useControls';
import {feed} from '../feed';
import {FeedContext} from '../feedContext';
import {useOpeningMessageCount} from './useOpeningMessageCount';

export const FeedProvider: FC<PropsWithChildren> = ({children}) => {
  const {connection, checkWay} = useControls();
  const hydrated = useHydration();
  const arriving = useReducer(feed.reduce, {count: useOpeningMessageCount(), checkWay}, feed.startingWith);
  const [, dispatch] = arriving;
  const {every} = usePageTime();
  const arrived = useEffectEvent(() => dispatch(feed.messageArrived({checkWay})));
  useEffect(() => {
    if (not(hydrated)) return undefined;
    dispatch(feed.connectionChanged({connection}));
    if (connection === 'closed') return undefined;
    return every(feed.arrivesEveryMilliseconds, () => arrived());
  }, [hydrated, connection, dispatch, every]);
  return <FeedContext.Provider value={arriving}>{children}</FeedContext.Provider>;
};
