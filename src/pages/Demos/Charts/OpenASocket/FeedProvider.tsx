import {FC, PropsWithChildren, useEffect, useReducer} from 'react';
import {not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {useControls} from '../../Controls';
import {ChartPart, chartsBook} from '../charts-book';
import {useTheChartPart} from '../useTheChartPart';
import {feed} from './feed';
import {feeding} from './feeding';

const messagesAtTheStart: Record<ChartPart, number> = {
  [chartsBook.drawTheChart]: 0,
  [chartsBook.openASocket]: 4,
  [chartsBook.joinThePast]: 9,
  price: 0,
  candles: 0,
  pressure: 0,
  pie: 0,
  [chartsBook.theWorkspace]: 0
};

export const FeedProvider: FC<PropsWithChildren> = ({children}) => {
  const {connection} = useControls();
  const hydrated = useHydrated();
  const arriving = useReducer(feed.reduce, messagesAtTheStart[useTheChartPart()], feed.startingWith);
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
