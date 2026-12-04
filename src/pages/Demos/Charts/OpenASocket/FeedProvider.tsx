import {FC, PropsWithChildren, useEffect, useReducer} from 'react';
import {not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {useControls} from '../../Controls';
import {chartsBook} from '../charts-book';
import {useShownPart} from '../useShownPart';
import {feed} from './feed';
import {feeding} from './feeding';

export const FeedProvider: FC<PropsWithChildren> = ({children}) => {
  const {connection} = useControls();
  const hydrated = useHydrated();
  const messagesAtTheStart = useShownPart().mBind(chartsBook.feedStartOf).orElse(0);
  const arriving = useReducer(feed.reduce, messagesAtTheStart, feed.startingWith);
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
