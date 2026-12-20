import {FC} from 'react';
import {classes} from '@components';
import {LastPlayedCell} from './LastPlayedCell';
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
          <th scope="col" className={headLook}>rapid</th>
          <th scope="col" className={headLook}>last played</th>
        </tr>
      </thead>
      <tbody>
        {shown.map((friend, at) => <tr key={friend.name}>
          <th scope="row" className={classes.of('friend-cell friend-name bold', at > 0 && 'club-ruled-above')}>{friend.name}</th>
          <td className={classes.of('friend-cell', at > 0 && 'club-ruled-above')}>
            {whenRated(friend, rating => rating, () => <span className="off-screen">no rapid games</span>)}
          </td>
          <LastPlayedCell friend={friend.name} isFirst={at === 0}/>
        </tr>)}
      </tbody>
    </table>
  </section>;
};
