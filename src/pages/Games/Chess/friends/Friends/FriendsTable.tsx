import {FC} from 'react';
import {has, not} from '@ryandur/sand';
import {useIsPhone} from '@page/pageWindow';
import {chessPlaces} from '../../chessAddress';
import {ChallengeCell} from './ChallengeCell';
import {FoundPlayers} from './FoundPlayers';
import {LastPlayedCell} from './LastPlayedCell';
import {PresenceCell} from './PresenceCell';
import {RatingCell} from './RatingCell';
import {useFriends} from '../knownFriends';

type FriendsTableProps = {readonly headedBy: string};

export const FriendsTable: FC<FriendsTableProps> = ({headedBy}) => {
  const {opened: {shown, page}, found} = useFriends();
  const isPhone = useIsPhone();
  return <section key={page} id={chessPlaces.friendsList} className="friends-rows focus-ringed"
    tabIndex={isPhone ? -1 : 0} aria-labelledby={headedBy}>
    <table className="friends-table paragraph steady-figures" aria-labelledby={headedBy}>
      <thead>
        <tr>
          <th scope="col" className="friend-cell friends-head club-headed">player</th>
          <th scope="col" className="friend-cell friends-head club-headed">now</th>
          {not(isPhone) && <>
            <th scope="col" className="friend-cell friends-head club-headed">rapid</th>
            <th scope="col" className="friend-cell friends-head club-headed">last played</th>
          </>}
          <th scope="col" className="friend-cell friends-head club-headed"><span className="off-screen">what you can
            do</span></th>
        </tr>
      </thead>
      <tbody className="club-ruled-between">
        {shown.map(friend => <tr key={friend.name}>
          <th scope="row" className="friend-cell friend-name broken-anywhere bold">{friend.name}</th>
          <PresenceCell friend={friend.name}/>
          {not(isPhone) && <><RatingCell friend={friend.name}/><LastPlayedCell friend={friend.name}/></>}
          <ChallengeCell friend={friend.name}/>
        </tr>)}
      </tbody>
      {has(found) && <FoundPlayers/>}
    </table>
  </section>;
};
