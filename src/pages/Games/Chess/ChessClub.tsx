import {FC} from 'react';
import {KeptGamesContext, useKeptGames} from './kept';
import {ChessGameContext} from './Context';
import {ChessDashboard} from './ChessDashboard';
import {ChessGame} from './ChessGame';
import {gamePlaces} from './gamePlaces';
import {useBoardAsked} from './useBoardAsked';
import './ChessClub.css';

const ChessRoom: FC = () => {
  const {asked, id} = useBoardAsked();
  const {gameOn} = useKeptGames();
  const opens = asked === gamePlaces.newGame || gameOn(asked).map(() => true).orElse(false);
  return opens ? <ChessGameContext key={id} id={id}><ChessGame/></ChessGameContext> : <ChessDashboard/>;
};

export const ChessClub: FC = () =>
  <article className="chess-club club-grounded" aria-labelledby="chess-club-name">
    <header className="chess-club-head club-filled inverse-ink">
      <h2 className="serif sub-title bold" id="chess-club-name">Chess club</h2>
    </header>
    <KeptGamesContext><ChessRoom/></KeptGamesContext>
  </article>;
