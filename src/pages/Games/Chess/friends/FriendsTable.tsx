import {FC} from 'react';
import {maybe} from '@ryandur/sand';
import {classes} from '@components';
import {LastPlayedCell} from './LastPlayedCell';
import {useFriends} from './useFriends';

const headLook = 'friend-cell friends-head card ink-underline caption';

type FriendsTableProps = {readonly headedBy: string};

export const FriendsTable: FC<FriendsTableProps> = ({headedBy}) => {
  const {opened: {shown, page}} = useFriends();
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
        {shown.map(({name, rapid}, at) => <tr key={name}>
          <th scope="row" className={classes.of('friend-cell friend-name bold', at > 0 && 'club-ruled-above')}>{name}</th>
          <td className={classes.of('friend-cell', at > 0 && 'club-ruled-above')}>
            {maybe(rapid).map(rating => <>{rating}</>).orElse(<span className="off-screen">no rapid games</span>)}
          </td>
          <LastPlayedCell friend={name} isFirst={at === 0}/>
        </tr>)}
      </tbody>
    </table>
  </section>;
};
