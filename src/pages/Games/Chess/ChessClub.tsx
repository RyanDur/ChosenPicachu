import {FC} from 'react';
import {KeptGamesContext, useKeptGames} from './kept';
import {ChessGameContext} from './Context';
import {ChessDashboard} from './ChessDashboard';
import {ChessGame} from './ChessGame';
import {MovesCardFold} from './MovesCardFold';
import {chessPlaces} from './chessPlaces';
import {useBoardAsked} from './useBoardAsked';
import './ChessClub.css';

const ChessRoom: FC = () => {
  const {asked, id} = useBoardAsked();
  const {isKept} = useKeptGames();
  const opens = asked === chessPlaces.newGame || isKept(asked);
  return <article className="chess-club club-grounded" aria-labelledby="chess-club-name">
    <header className="chess-club-head club-filled inverse-ink">
      <h2 className="serif sub-title bold" id="chess-club-name">Chess club</h2>
      {opens && <MovesCardFold/>}
    </header>
    {opens ? <ChessGameContext key={id} id={id}><ChessGame/></ChessGameContext> : <ChessDashboard/>}
  </article>;
};

export const ChessClub: FC = () => <KeptGamesContext><ChessRoom/></KeptGamesContext>;
