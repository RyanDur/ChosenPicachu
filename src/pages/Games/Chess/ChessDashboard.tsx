import {FC} from 'react';
import {ChallengeContext, useChallenge} from './challenging';
import {chessPlaces} from './chessPlaces';
import {ClubTabs} from './ClubTabs';
import {CopyingContext} from './boards/copying';
import {Friends} from './friends';
import {ChallengeOfferContext} from './friends/challengeOffer';
import {FriendsContext, useFriendsAsked} from './friends/knownFriends';
import {KeptBoards} from './boards';
import {NewGame} from './newGame';
import {NewGameClockContext} from './newGame/newGameClock';
import {NewGameFriendContext} from './newGame/newGameFriend';
import {OnlineGamesContext} from './onlineGames';
import {RemovalContext} from './boards/removal';
import {StartContext} from './starting';
import {WaitingChallengeList} from './waitingChallenges';
import {NextAnswerContext, useNextAnswer} from './waitingChallenges/nextAnswer';
import './ChessDashboard.css';

const GamesTab: FC = () => {
  const {keepsThePlayHeading} = useNextAnswer();
  return <section className="chess-dashboard">
    <WaitingChallengeList/>
    <section className="dashboard-part" aria-labelledby={chessPlaces.playHeading}>
      <h3 ref={keepsThePlayHeading} className="serif-heading" id={chessPlaces.playHeading} tabIndex={-1}>Play</h3>
      <StartContext><NewGameClockContext><NewGameFriendContext>
        <NewGame/>
      </NewGameFriendContext></NewGameClockContext></StartContext>
    </section>
    <OnlineGamesContext>
      <RemovalContext><CopyingContext><KeptBoards/></CopyingContext></RemovalContext>
    </OnlineGamesContext>
  </section>;
};

const ShownTab: FC = () => {
  const {choosesAFriend} = useChallenge();
  return useFriendsAsked().isShown
    ? <ChallengeOfferContext onChallenged={choosesAFriend}><Friends/></ChallengeOfferContext>
    : <NextAnswerContext><GamesTab/></NextAnswerContext>;
};

export const ChessDashboard: FC = () => <FriendsContext>
  <ClubTabs/>
  <ChallengeContext><ShownTab/></ChallengeContext>
</FriendsContext>;
