import {FC} from 'react';
import {Header} from '@page/Header';
import {PageError} from '@page/closedRoom';
import {gamesListing} from './gamesListing';
import {PlayerSeat} from './Chess/seat/PlayerSeat';
import {LivePlayer} from './Chess/seat/LivePlayer';
import {ChessClub} from './Chess/ChessClub';
import './GamesRoom.css';

export const ErrorBoundary: FC = () => <>
  <Header pageName="Games" listed={gamesListing}/>
  <main className="app-main field"><PageError/></main>
</>;

export const Room: FC = () => <LivePlayer>
  <Header pageName="Games" listed={gamesListing}><PlayerSeat/></Header>
  <main className="app-main games-room in-view"><ChessClub/></main>
</LivePlayer>;
