import {FC} from 'react';
import {ChallengeContext} from './challenging';
import {chessPlaces} from './chessPlaces';
import {ClubTabs} from './ClubTabs';
import {CopyingContext} from './copying';
import {Friends, FriendsContext, useFriendsAsked} from './friends';
import {KeptBoards} from './KeptBoards';
import {NewGame} from './NewGame';
import {NewGameClockContext} from './newGameClock';
import {NewGameFriendContext} from './newGameFriend';
import {OnlineGamesContext} from './online';
import {RemovalContext} from './removal';
import {StartContext} from './starting';
import {useChallengeFocus} from './useChallengeFocus';
import {WaitingForYou} from './waiting';
import './ChessDashboard.css';

const Games: FC = () =>
  <section className="chess-dashboard" {...useChallengeFocus()}>
    <WaitingForYou/>
    <section className="dashboard-part" aria-labelledby={chessPlaces.playHeading}>
      <h3 className="serif sub-title bold" id={chessPlaces.playHeading} tabIndex={-1}>Play</h3>
      <StartContext><NewGameClockContext><NewGameFriendContext>
        <NewGame/>
      </NewGameFriendContext></NewGameClockContext></StartContext>
    </section>
    <OnlineGamesContext>
      <RemovalContext><CopyingContext><KeptBoards/></CopyingContext></RemovalContext>
    </OnlineGamesContext>
  </section>;

const ShownTab: FC = () => useFriendsAsked().isShown ? <Friends/> : <Games/>;

export const ChessDashboard: FC = () => <FriendsContext>
  <ClubTabs/>
  <ChallengeContext><ShownTab/></ChallengeContext>
</FriendsContext>;
