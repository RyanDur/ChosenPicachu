import {FC, ReactNode} from 'react';
import {useFriends} from '../knownFriends';
import type {FriendStatus} from '../knownFriends/friendBook';

const said: Record<FriendStatus, ReactNode> = {
  playing: <><span className="friend-dot circular club-around"/>playing</>,
  online: <><span className="friend-dot circular club-around"/>online</>,
  offline: <><span className="friend-dot circular club-away"/>offline</>,
  notKnown: <span className="off-screen">not known</span>
};

type PresenceCellProps = {readonly friend: string};

export const PresenceCell: FC<PresenceCellProps> = ({friend}) => {
  const {whenSeen} = useFriends();
  return <td className="friend-cell unbroken">
    {whenSeen(friend, seen => said[seen])}
  </td>;
};
