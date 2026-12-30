import {FC, ReactNode} from 'react';
import {unions} from '@components/unions';
import {lastPlayed} from './lastPlayed';
import {usePageTime} from '@page/pageTime';
import {useFriends} from '../../knownFriends';

type LastPlayedCellProps = {readonly friend: string};

export const LastPlayedCell: FC<LastPlayedCellProps> = ({friend}) => {
  const {today, dayOf} = usePageTime();
  const {whenHeard, stoppedAsking} = useFriends();
  return <td className="friend-cell">
    {whenHeard(friend, heard => unions.caseOf(heard, {
      played: ({at}): ReactNode => lastPlayed.said(dayOf(at), today()),
      never: (): ReactNode => 'never with you',
      unreadable: (): ReactNode => <span className="off-screen">not known</span>
    }), () => stoppedAsking && <span className="off-screen">not known</span>)}
  </td>;
};
