import {FC} from 'react';
import {empty, not} from '@ryandur/sand';
import {Paths} from '@navigation';
import {CarriedLink} from '@navigation/carried-link';
import {tabListLook, tabLook, tabsLook} from '@navigation/Tabs';
import {chessPlaces} from './chessPlaces';
import {useFriendsAsked} from './friends';
import {usePlayer} from './lichess';
import {useWaiting, waiting} from './waiting';
import './ClubTabs.css';

const leaving = [...chessPlaces.tabNames, ...chessPlaces.gameNames];

export const ClubTabs: FC = () => {
  const {whenSignedIn} = usePlayer();
  const {isShown} = useFriendsAsked();
  const {held: {challenges}} = useWaiting();
  const count = challenges.length;
  return whenSignedIn(() => <nav aria-label="Chess club" className={tabsLook}>
    <ul className={tabListLook}>
      <li className={tabLook}>
        <CarriedLink className="path" to={Paths.games} leaving={leaving} preventScrollReset
          aria-current={not(isShown) ? 'page' : undefined}>{empty(challenges) ? 'Games' : <>
            <span aria-hidden="true">Games</span>
            <span className="off-screen">{`Games, ${waiting.counted(count)}`}</span>
            <span className="tab-count round-ended amber-filled caption bold" aria-hidden="true">{count}</span>
          </>}</CarriedLink>
      </li>
      <li className={tabLook}>
        <CarriedLink className="path" to={chessPlaces.friends()} leaving={leaving} preventScrollReset
          aria-current={isShown ? 'page' : undefined}>Friends</CarriedLink>
      </li>
    </ul>
  </nav>);
};
