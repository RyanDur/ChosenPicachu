import {FC} from 'react';
import {ChallengeProvider, useChallenge} from '../../friendChallenge';
import {chessPlaces} from '../../chessAddress';
import {ClubTabs} from './ClubTabs';
import {GameCopyProvider} from '../../boards/gameCopy';
import {Friends} from '../../friends/Friends';
import {ChallengeOfferProvider} from '../../friends/challengeOffer';
import {FriendsProvider, useFriendsPlace} from '../../friends/knownFriends';
import {KeptBoards} from '../../boards/KeptBoards';
import {NewGame} from '../../newGame/NewGame';
import {NewGameClockProvider} from '../../newGame/newGameClock';
import {NewGameFriendProvider} from '../../newGame/newGameFriend';
import {OnlineGamesProvider} from '../../onlineGames';
import {RemovalProvider} from '../../boards/removal';
import {StartProvider} from '../../computerGameStart';
import {WaitingChallengeList} from '../../waitingChallenges/WaitingChallengeList';
import {NextAnswerProvider, useNextAnswer} from '../../waitingChallenges/nextAnswer';
import '../../DashboardPart.css';
import './ChessDashboard.css';

const GamesTab: FC = () => {
  const {keepsThePlayHeading} = useNextAnswer();
  return <section className="chess-dashboard">
    <WaitingChallengeList/>
    <section className="dashboard-part" aria-labelledby={chessPlaces.playHeading}>
      <h3 ref={keepsThePlayHeading} className="serif-heading" id={chessPlaces.playHeading} tabIndex={-1}>Play</h3>
      <StartProvider><NewGameClockProvider><NewGameFriendProvider>
        <NewGame/>
      </NewGameFriendProvider></NewGameClockProvider></StartProvider>
    </section>
    <OnlineGamesProvider>
      <RemovalProvider><GameCopyProvider><KeptBoards/></GameCopyProvider></RemovalProvider>
    </OnlineGamesProvider>
  </section>;
};

const ShownTab: FC = () => {
  const {choosesAFriend} = useChallenge();
  return useFriendsPlace().isShown
    ? <ChallengeOfferProvider onChallenged={choosesAFriend}><Friends/></ChallengeOfferProvider>
    : <NextAnswerProvider><GamesTab/></NextAnswerProvider>;
};

export const ChessDashboard: FC = () => <FriendsProvider>
  <ClubTabs/>
  <ChallengeProvider><ShownTab/></ChallengeProvider>
</FriendsProvider>;
