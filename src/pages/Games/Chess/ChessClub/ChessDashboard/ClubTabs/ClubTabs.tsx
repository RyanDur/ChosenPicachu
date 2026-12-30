import {FC} from 'react';
import {empty, not} from '@ryandur/sand';
import {Paths} from '@navigation';
import {CarriedLink} from '@navigation/carriedLink';
import {usePlayer} from '@components/lichess';
import {chessPlaces} from '../../../chessAddress';
import {useFriendsPlace} from '../../../friends/knownFriends';
import {useChallengeInbox, challengeInbox} from '../../../waitingChallenges';
import './ClubTabs.css';

const leaving = [...chessPlaces.tabNames, ...chessPlaces.gameNames];

export const ClubTabs: FC = () => {
  const {whenSignedIn} = usePlayer();
  const {isShown} = useFriendsPlace();
  const {held: {challenges}} = useChallengeInbox();
  const count = challenges.length;
  return whenSignedIn(() => <nav aria-label="Chess club" className="tabs backdrop-strip">
    <ul className="tab-list">
      <li className="tab tabbed attentive">
        <CarriedLink className="path" to={Paths.games} leaving={leaving} preventScrollReset
          aria-current={not(isShown) ? 'page' : undefined}>{empty(challenges) ? 'Games' : <>
            <span aria-hidden="true">Games</span>
            <span className="off-screen">{`Games, ${challengeInbox.counted(count)}`}</span>
            <span className="tab-count round-ended amber-filled caption bold" aria-hidden="true">{count}</span>
          </>}</CarriedLink>
      </li>
      <li className="tab tabbed attentive">
        <CarriedLink className="path" to={chessPlaces.friends()} leaving={leaving} preventScrollReset
          aria-current={isShown ? 'page' : undefined}>Friends</CarriedLink>
      </li>
    </ul>
  </nav>);
};
