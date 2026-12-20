import {FC, ReactNode} from 'react';
import {unions} from '@components/unions';
import {lastPlayed} from './lastPlayed';
import {useFriends} from './useFriends';

const notKnown = <span className="off-screen">not known</span>;

type LastPlayedCellProps = {readonly friend: string};

export const LastPlayedCell: FC<LastPlayedCellProps> = ({friend}) => {
  const {whenHeard, stoppedAsking} = useFriends();
  return <td className="friend-cell">
    {whenHeard(friend, heard => unions.caseOf(heard, 'type', {
      played: ({at}): ReactNode => lastPlayed.said(at, Date.now()),
      never: (): ReactNode => 'never with you',
      unreadable: (): ReactNode => notKnown
    }), () => stoppedAsking && notKnown)}
  </td>;
};
