import {FC} from 'react';
import {Friend} from '../lichess';
import {NotKnown} from './NotKnown';
import {useFriends} from './useFriends';

type RatingCellProps = {readonly friend: Friend};

export const RatingCell: FC<RatingCellProps> = ({friend}) => {
  const {whenRated} = useFriends();
  return <td className="friend-cell">
    {whenRated(friend, rating => rating === 'notKnown' ? <NotKnown/> : rating,
      () => <span className="off-screen">no rapid games</span>)}
  </td>;
};
