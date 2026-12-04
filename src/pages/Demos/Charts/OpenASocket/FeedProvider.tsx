import {FC, PropsWithChildren, useEffect, useReducer} from 'react';
import {useControls} from '../../Controls';
import {feed} from './feed';
import {feeding} from './feeding';

export const FeedProvider: FC<PropsWithChildren> = ({children}) => {
  const {connection} = useControls();
  const arriving = useReducer(feed.reduce, connection, feed.startedOn);
  const [, dispatch] = arriving;
  useEffect(() => {
    dispatch(feed.connectionChanged(connection));
    if (connection === 'closed') return undefined;
    const ticking = setInterval(() => dispatch(feed.messageArrived()), feed.arrivesEveryMilliseconds);
    return () => clearInterval(ticking);
  }, [connection, dispatch]);
  return <feeding.Provider value={arriving}>{children}</feeding.Provider>;
};
