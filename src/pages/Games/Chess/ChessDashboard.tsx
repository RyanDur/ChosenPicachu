import {FC} from 'react';
import {chessPlaces} from './chessPlaces';
import {CopyingContext} from './copying';
import {KeptBoards} from './KeptBoards';
import {LimitMetContext} from './limitMet';
import {NewGame} from './NewGame';
import {RemovalContext} from './removal';
import {StartContext} from './starting';
import './ChessDashboard.css';

export const ChessDashboard: FC = () =>
  <section className="chess-dashboard">
    <section className="dashboard-part" aria-labelledby={chessPlaces.playHeading}>
      <h3 className="serif sub-title bold" id={chessPlaces.playHeading} tabIndex={-1}>Play</h3>
      <StartContext><LimitMetContext><NewGame/></LimitMetContext></StartContext>
    </section>
    <RemovalContext><CopyingContext><KeptBoards/></CopyingContext></RemovalContext>
  </section>;
