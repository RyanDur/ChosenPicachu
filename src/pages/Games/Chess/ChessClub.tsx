import {FC} from 'react';
import {ChessGameContext} from './Context';
import {ChessGame} from './ChessGame';
import './ChessClub.css';

export const ChessClub: FC = () =>
  <article className="chess-club club-grounded" aria-labelledby="chess-club-name">
    <header className="chess-club-head club-filled inverse-ink">
      <h2 className="serif sub-title bold" id="chess-club-name">Chess club</h2>
    </header>
    <ChessGameContext>
      <ChessGame/>
    </ChessGameContext>
  </article>;
