import {FC, PropsWithChildren, useEffect, useReducer, useState} from 'react';
import {useControls} from '../../Controls';
import {feed} from './feed';
import {feeding} from './feeding';

export const FeedProvider: FC<PropsWithChildren> = ({children}) => {
  const {connection} = useControls();
  const arriving = useReducer(feed.reduce, feed.initial);
  const [, dispatch] = arriving;
  const [connectionLastSeen, seeConnection] = useState(connection);
  if (connection !== connectionLastSeen) {
    seeConnection(connection);
    dispatch(feed.connectionChanged());
  }
  useEffect(() => {
    if (connection === 'closed') return undefined;
    const ticking = setInterval(() => dispatch(feed.messageArrived()), feed.arrivesEveryMilliseconds);
    return () => clearInterval(ticking);
  }, [connection, dispatch]);
  return <feeding.Provider value={arriving}>{children}</feeding.Provider>;
};
