import {FC} from 'react';
import {CarriedLink} from '@navigation/carried-link';
import {BoardDiagram} from './BoardDiagram';
import {chessPlaces} from './chessPlaces';
import {CopyingContext} from './copying';
import {KeptBoards} from './KeptBoards';
import {KeptWhere} from './KeptWhere';
import {RemovalContext} from './removal';
import './ChessDashboard.css';

export const ChessDashboard: FC = () =>
  <section className="chess-dashboard">
    <section className="dashboard-part" aria-labelledby={chessPlaces.playHeading}>
      <h3 className="serif sub-title bold" id={chessPlaces.playHeading} tabIndex={-1}>Play</h3>
      <article className="board-card new-board card club-outlined rounded-corners">
        <BoardDiagram/>
        <h4 className="paragraph bold">Two players at this screen</h4>
        <p className="paragraph muted-ink">White sits at the left and Black at the right. On a phone held upright, White
          sits at the bottom and Black at the top.</p>
        <KeptWhere/>
        <CarriedLink className="board-link club-pressable rounded-corners paragraph bold reachable"
          to={chessPlaces.toGame(chessPlaces.newGame)} leaving={chessPlaces.moveNames}>Start a game</CarriedLink>
      </article>
    </section>
    <RemovalContext><CopyingContext><KeptBoards/></CopyingContext></RemovalContext>
  </section>;
