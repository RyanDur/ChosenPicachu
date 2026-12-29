import {FC, useEffect, useEffectEvent} from 'react';
import {useNavigate} from 'react-router';
import {has, not} from '@ryandur/sand';
import {classes} from '@components';
import {usePlayer} from '@components/lichess';
import {Paths} from '@navigation';
import {useCarriedAddress} from '@navigation/searchParams';
import {KeptGamesProvider, useKeptGames} from '../keptGames';
import {ChessGameProvider, useGameKind} from '../game';
import {FollowedGameProvider, useFollowedGame} from '../game/followedGame';
import {ChessDashboard} from '../ChessDashboard';
import {ChessGame} from '../ChessGame';
import {MovesCardFold} from './MovesCardFold';
import {chessPlaces} from '../chessPlaces';
import {StartProvider} from '../starting';
import {useBoardAsked} from '../useBoardAsked';
import {useMovesCard} from '../useMovesCard';
import {useNewGameId} from './useNewGameId';
import {ChallengeArrival, WaitingProvider} from '../waitingChallenges';
import './ChessClub.css';

const ChessRoom: FC = () => {
  const asked = useBoardAsked();
  const newGameId = useNewGameId();
  const id = asked === chessPlaces.newGame ? newGameId : asked;
  const {isKept, isYours} = useKeptGames();
  const {isOnLichess, position, refused} = useFollowedGame();
  const {title} = useGameKind(asked);
  const {onSignedOut} = usePlayer();
  const navigate = useNavigate();
  const plainDashboard = useCarriedAddress().without(chessPlaces.gameNames).toward(Paths.games).address;
  const {shown} = useMovesCard();
  const leavesYourGame = useEffectEvent(() => {
    if (isYours(asked)) void navigate(plainDashboard, {replace: true});
  });
  useEffect(() => onSignedOut(() => leavesYourGame()), [onSignedOut]);
  const isThere = not(isOnLichess && has(refused));
  const opens = asked === chessPlaces.newGame || has(position) || isKept(asked) && isThere;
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
    <WaitingProvider><ChessRoom/></WaitingProvider>
  </FollowedGameProvider>
</KeptGamesProvider>;
