import {FC} from 'react';
import {NotKnown} from './NotKnown';
import {NowCell} from './NowCell';
import {RatingCell} from './RatingCell';
import {useFriends} from './useFriends';
import {useFriendSearch} from './useFriendSearch';

export const FoundPlayers: FC = () => {
  const {found} = useFriends();
  const {follow, isFollowing} = useFriendSearch();
  return <tbody className="club-ruled-between">
    <tr>
      <th scope="rowgroup" colSpan={5} className="friend-cell found-head caption bold">On Lichess, not in your list</th>
    </tr>
    {found.map(player => <tr key={player.name}>
      <th scope="row" className="friend-cell unbroken bold">{player.name}</th>
      <NowCell friend={player.name}/>
      <RatingCell friend={player}/>
      <td className="friend-cell"><NotKnown/></td>
      <td className="friend-cell follow-cell card">
        <button type="button" aria-label={`Follow ${player.name}`} aria-disabled={isFollowing}
          className="follow-go club-pressable borderless rounded-corners paragraph bold reachable"
          onClick={() => follow(player.name)}>Follow</button>
      </td>
    </tr>)}
  </tbody>;
};
