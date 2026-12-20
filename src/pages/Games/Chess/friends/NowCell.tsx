import {FC, ReactNode} from 'react';
import {Seen} from './friendsKnown';
import {NotKnown} from './NotKnown';
import {useFriends} from './useFriends';

const said: Record<Seen, ReactNode> = {
  playing: <><span className="friend-dot circular club-around"/>playing</>,
  online: <><span className="friend-dot circular club-around"/>online</>,
  offline: <><span className="friend-dot circular club-away"/>offline</>,
  notKnown: <NotKnown/>
};

type NowCellProps = {readonly friend: string};

export const NowCell: FC<NowCellProps> = ({friend}) => {
  const {whenSeen} = useFriends();
  return <td className="friend-cell unbroken">
    {whenSeen(friend, seen => said[seen])}
  </td>;
};
