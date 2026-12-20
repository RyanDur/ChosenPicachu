import {FC, ReactNode} from 'react';
import {not} from '@ryandur/sand';
import {classes} from '@components';
import {unions} from '@components/unions';
import {lastPlayed} from './lastPlayed';
import {useFriends} from './useFriends';

const notKnown = <span className="off-screen">not known</span>;

type LastPlayedCellProps = {readonly friend: string; readonly isFirst: boolean};

export const LastPlayedCell: FC<LastPlayedCellProps> = ({friend, isFirst}) => {
  const {whenHeard, stoppedAsking} = useFriends();
  return <td className={classes.of('friend-cell', not(isFirst) && 'club-ruled-above')}>
    {whenHeard(friend, heard => unions.caseOf(heard, 'type', {
      played: ({at, heardAt}): ReactNode => lastPlayed.said(at, heardAt),
      never: (): ReactNode => 'never with you',
      unreadable: (): ReactNode => notKnown
    }), () => stoppedAsking && notKnown)}
  </td>;
};
