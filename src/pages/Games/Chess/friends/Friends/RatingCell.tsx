import {FC} from 'react';
import {useFriends} from '../knownFriends';

type RatingCellProps = {readonly friend: string};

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
