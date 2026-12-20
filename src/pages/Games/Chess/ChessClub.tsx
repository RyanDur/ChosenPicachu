import {FC, useEffect, useEffectEvent} from 'react';
import {useNavigate} from 'react-router';
import {has, maybe, not} from '@ryandur/sand';
import {classes} from '@components';
import {Paths} from '@navigation';
import {useCarriedAddress} from '@navigation/search-params';
import {GameKind, KeptGamesContext, useKeptGames} from './kept';
import {usePlayer} from './lichess';
import {ChessGameContext, FollowedGameContext, useFollowedGame} from './Context';
import {ChessDashboard} from './ChessDashboard';
import {ChessGame} from './ChessGame';
import {MovesCardFold} from './MovesCardFold';
import {chessPlaces} from './chessPlaces';
import {gameSetUp} from './gameSetUp';
import {StartContext} from './starting';
import {useBoardAsked} from './useBoardAsked';
import {useMovesCard} from './useMovesCard';
import './ChessClub.css';

const ChessRoom: FC = () => {
  const {asked, id} = useBoardAsked();
  const {gameOn, isKept, isYours} = useKeptGames();
  const {isOnLichess, position, refused} = useFollowedGame();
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
  const playingWhom = gameOn(asked).map((kept): GameKind => kept)
    .or(() => maybe(position).map(gameSetUp.online))
    .map(gameSetUp.title).orElse('');
  return <article className={classes.of('chess-club club-grounded', not(shown) && 'moves-card-away')}
    aria-labelledby="chess-club-name">
    <header className="chess-club-head club-filled inverse-ink">
      <h2 className="serif sub-title bold" id="chess-club-name">Chess club</h2>
      {opens && isOnLichess && <p className="playing-whom paragraph">{playingWhom}</p>}
      {opens && <MovesCardFold/>}
    </header>
    {opens ? <ChessGameContext key={id} id={id}>
      <StartContext><ChessGame/></StartContext>
    </ChessGameContext> : <ChessDashboard/>}
  </article>;
};

export const ChessClub: FC = () => <KeptGamesContext>
  <FollowedGameContext><ChessRoom/></FollowedGameContext>
</KeptGamesContext>;
