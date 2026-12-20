import {FC} from 'react';
import {LastPlayedCell} from './LastPlayedCell';
import {NowCell} from './NowCell';
import {useFriends} from './useFriends';

const headLook = 'friend-cell friends-head card ink-underline caption';

type FriendsTableProps = {readonly headedBy: string};

export const FriendsTable: FC<FriendsTableProps> = ({headedBy}) => {
  const {opened: {shown, page}, whenRated} = useFriends();
  return <section key={page} className="friends-rows focus-ringed" tabIndex={0} aria-labelledby={headedBy}>
    <table className="friends-table paragraph steady-figures" aria-labelledby={headedBy}>
      <thead>
        <tr>
          <th scope="col" className={headLook}>player</th>
          <th scope="col" className={headLook}>now</th>
          <th scope="col" className={headLook}>rapid</th>
          <th scope="col" className={headLook}>last played</th>
        </tr>
      </thead>
      <tbody className="club-ruled-between">
        {shown.map(friend => <tr key={friend.name}>
          <th scope="row" className="friend-cell unbroken bold">{friend.name}</th>
          <NowCell friend={friend.name}/>
          <td className="friend-cell">
            {whenRated(friend, rating => rating, () => <span className="off-screen">no rapid games</span>)}
          </td>
          <LastPlayedCell friend={friend.name}/>
        </tr>)}
      </tbody>
    </table>
  </section>;
};
