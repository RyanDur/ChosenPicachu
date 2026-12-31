import {FC} from 'react';
import {not} from '@ryandur/sand';
import {classes} from '@components';
import {KeptGamesProvider} from '../keptGames';
import {ChessGameProvider, useGameKind} from '../game';
import {FollowedGameProvider, useFollowedGame} from '../game/followedGame';
import {ChessDashboard} from './ChessDashboard';
import {ChessGame} from '../ChessGame';
import {MovesCardFold} from './MovesCardFold';
import {chessPlaces, useBoardId, useMovesCard} from '../chessAddress';
import {StartProvider} from '../computerGameStart';
import {useBoardPresence} from './useBoardPresence';
import {useNewGameId} from './useNewGameId';
import {useSignOutDeparture} from './useSignOutDeparture';
import {ChallengeArrival, ChallengeInboxProvider} from '../waitingChallenges';
import './ChessClub.css';

const ChessRoom: FC = () => {
  const asked = useBoardId();
  const newGameId = useNewGameId();
  const id = asked === chessPlaces.newGame ? newGameId : asked;
  const opens = useBoardPresence();
  const {isOnLichess} = useFollowedGame();
  const {title} = useGameKind(asked);
  const {shown} = useMovesCard();
  useSignOutDeparture();
  return <article className={classes.of('chess-club club-grounded', not(shown) && 'moves-card-away')}
    aria-labelledby="chess-club-name">
    <header className="chess-club-head club-filled inverse-ink">
      <h2 className="serif-heading" id="chess-club-name">Chess club</h2>
      {opens && isOnLichess && <p className="playing-whom paragraph">{title}</p>}
      {opens && <MovesCardFold/>}
    </header>
    {opens ? <ChessGameProvider key={id} id={id}>
      <StartProvider><ChessGame/></StartProvider>
    </ChessGameProvider> : <ChessDashboard/>}
    <ChallengeArrival/>
  </article>;
};

export const ChessClub: FC = () => <KeptGamesProvider>
  <FollowedGameProvider>
    <ChallengeInboxProvider><ChessRoom/></ChallengeInboxProvider>
  </FollowedGameProvider>
</KeptGamesProvider>;
