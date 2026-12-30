import {FC} from 'react';
import {not} from '@ryandur/sand';
import {useIsPhone} from '@page/pageWindow';
import {PresenceCell} from './PresenceCell';
import {RatingCell} from './RatingCell';
import {useFriends, useFriendSearch} from '../knownFriends';

export const FoundPlayers: FC = () => {
  const {found} = useFriends();
  const {follow, isFollowing} = useFriendSearch();
  const isPhone = useIsPhone();
  return <tbody className="club-ruled-between">
    <tr>
      <th scope="rowgroup" colSpan={isPhone ? 3 : 5} className="friend-cell found-head caption bold">
        On Lichess, not in your list</th>
    </tr>
    {found.map(name => <tr key={name}>
      <th scope="row" className="friend-cell friend-name broken-anywhere bold">{name}</th>
      <PresenceCell friend={name}/>
      {not(isPhone) && <>
        <RatingCell friend={name}/>
        <td className="friend-cell"><span className="off-screen">not known</span></td>
      </>}
      <td className="friend-cell friend-choice">
        <button type="button" aria-label={`Follow ${name}`} aria-disabled={isFollowing}
          className="friend-go club-pressable"
          onClick={() => follow(name)}>Follow</button>
      </td>
    </tr>)}
  </tbody>;
};
