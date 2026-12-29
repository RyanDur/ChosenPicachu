import {FC, useId} from 'react';
import {playersOnLichess} from '@components/lichess/otherPlayers';
import {useFriendSearch} from '../knownFriends';

type FriendSearchProps = {readonly describedBy: string};

export const FriendSearch: FC<FriendSearchProps> = ({describedBy}) => {
  const id = useId();
  const {typed, types, leavesTheSearch, timesFollowed} = useFriendSearch();
  return <search>
    <label className="off-screen" htmlFor={id}>Search your list and Lichess</label>
    <input type="search" id={id} className="friend-search-field club-field"
      placeholder="Search your list and Lichess" aria-describedby={describedBy} autoComplete="off" spellCheck={false}
      maxLength={playersOnLichess.longestName} autoFocus={timesFollowed > 0} value={typed}
      onChange={({currentTarget: {value}}) => types(value)} onBlur={leavesTheSearch}/>
  </search>;
};
