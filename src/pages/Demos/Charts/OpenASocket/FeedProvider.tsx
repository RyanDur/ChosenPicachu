import {FC, PropsWithChildren, useEffect, useReducer} from 'react';
import {not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {useControls} from '../../Controls';
import {chartsBook} from '../charts-book';
import {feed} from './feed';
import {feeding} from './feeding';

type FeedPart = typeof chartsBook.openASocket | typeof chartsBook.joinThePast;

const messagesAtTheStart: Record<FeedPart, number> = {[chartsBook.openASocket]: 4, [chartsBook.joinThePast]: 9};

export const FeedProvider: FC<PropsWithChildren<{part: FeedPart}>> = ({part, children}) => {
  const {connection} = useControls();
  const hydrated = useHydrated();
  const arriving = useReducer(feed.reduce, messagesAtTheStart[part], feed.startingWith);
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
