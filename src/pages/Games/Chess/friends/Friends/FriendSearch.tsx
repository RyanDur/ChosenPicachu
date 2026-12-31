import {FC, useId} from 'react';
import {lichessPlayers} from '@components/lichess/otherPlayers';
import {useFriendSearch} from '../knownFriends';

type FriendSearchProps = {readonly describedBy: string};

export const FriendSearch: FC<FriendSearchProps> = ({describedBy}) => {
  const id = useId();
  const {typed, types, leavesSearch, timesFollowed} = useFriendSearch();
  return <search className="friend-search">
    <label className="off-screen" htmlFor={id}>Search your list and Lichess</label>
    <input type="search" id={id} className="friend-search-field club-field"
      placeholder="Search your list and Lichess" aria-describedby={describedBy} autoComplete="off" spellCheck={false}
      maxLength={lichessPlayers.longestName} autoFocus={timesFollowed > 0} value={typed}
      onChange={({currentTarget: {value}}) => types(value)} onBlur={leavesSearch}/>
  </search>;
};
