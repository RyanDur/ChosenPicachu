import {FC} from 'react';
import {Navigate} from 'react-router';
import {not} from '@ryandur/sand';
import {classes} from '@components';
import {Paths} from '@navigation';
import {useCarriedAddress} from '@navigation/search-params';
import {KeptGamesContext, useKeptGames} from './kept';
import {usePlayer} from './lichess';
import {ChessGameContext} from './Context';
import {ChessDashboard} from './ChessDashboard';
import {ChessGame} from './ChessGame';
import {MovesCardFold} from './MovesCardFold';
import {chessPlaces} from './chessPlaces';
import {useBoardAsked} from './useBoardAsked';
import {useMovesCard} from './useMovesCard';
import './ChessClub.css';

const ChessRoom: FC = () => {
  const {asked, id} = useBoardAsked();
  const {isKept, isAnothers} = useKeptGames();
  const {whenSignedOut} = usePlayer();
  const plainDashboard = useCarriedAddress().without(chessPlaces.gameNames).toward(Paths.games).address;
  const {shown} = useMovesCard();
  const opens = asked === chessPlaces.newGame || isKept(asked);
  return <article className={classes.of('chess-club club-grounded', not(shown) && 'moves-card-away')}
    aria-labelledby="chess-club-name">
    <header className="chess-club-head club-filled inverse-ink">
      <h2 className="serif sub-title bold" id="chess-club-name">Chess club</h2>
      {opens && <MovesCardFold/>}
    </header>
    {opens ? <ChessGameContext key={id} id={id}><ChessGame/></ChessGameContext> : <ChessDashboard/>}
    {whenSignedOut(({justNow}) => justNow && isAnothers(asked) && <Navigate replace to={plainDashboard}/>)}
  </article>;
};

export const ChessClub: FC = () => <KeptGamesContext><ChessRoom/></KeptGamesContext>;
