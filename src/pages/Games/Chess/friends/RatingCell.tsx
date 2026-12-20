import {FC} from 'react';
import {Friend} from '../lichess';
import {useFriends} from './useFriends';

type RatingCellProps = {readonly friend: Friend};

export const RatingCell: FC<RatingCellProps> = ({friend}) => {
  const {whenRated} = useFriends();
  return <td className="friend-cell">
    {whenRated(friend, {
      rated: rating => rating,
      notKnown: () => <span className="off-screen">not known</span>,
      unrated: () => <span className="off-screen">no rapid games</span>
    })}
  </td>;
};
