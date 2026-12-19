import {FC} from 'react';
import {CarriedLink} from '@navigation/carried-link';
import {BoardPicture} from './BoardPicture';
import {gamePlaces} from './gamePlaces';
import {KeptBoards} from './KeptBoards';
import './ChessDashboard.css';

export const ChessDashboard: FC = () =>
  <section className="chess-dashboard">
    <section className="dashboard-part" aria-labelledby={gamePlaces.playHeading}>
      <h3 className="serif sub-title bold" id={gamePlaces.playHeading} tabIndex={-1}>Play</h3>
      <article className="board-card new-board card club-outlined rounded-corners">
        <BoardPicture/>
        <h4 className="paragraph bold">Two players at this screen</h4>
        <p className="paragraph muted-ink">White sits at the left and Black at the right.
          The game is kept in this browser, so you can leave it and come back.</p>
        <CarriedLink className="board-link club-pressable rounded-corners paragraph bold reachable"
          to={gamePlaces.toGame(gamePlaces.newGame)}>Start a game</CarriedLink>
      </article>
    </section>
    <KeptBoards/>
  </section>;
