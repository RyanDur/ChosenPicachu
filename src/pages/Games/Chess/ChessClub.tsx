import {FC} from 'react';
import {ChessGame} from './ChessGame';
import '../../../styles/chess.css';
import './ChessClub.css';

export const ChessClub: FC = () =>
  <article className="chess-club club-grounded">
    <header className="chess-club-head club-filled inverse-ink">
      <p className="chess-club-mark serif sub-title bold">Chess club</p>
    </header>
    <ChessGame/>
  </article>;
