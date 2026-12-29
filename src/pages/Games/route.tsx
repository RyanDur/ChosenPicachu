import {FC} from 'react';
import {Header, PageError} from '@page';
import {gamesListing} from './gamesListing';
import {PlayerProvider} from './Chess/lichess';
import {PlayerSeat} from './Chess/lichess/seat';
import {ChessClub} from './Chess/ChessClub';
import './GamesRoom.css';

export const ErrorBoundary: FC = () => <>
  <Header pageName="Games" listed={gamesListing}/>
  <main className="app-main field"><PageError/></main>
</>;

export const Room: FC = () => <PlayerProvider>
  <Header pageName="Games" listed={gamesListing}><PlayerSeat/></Header>
  <main className="app-main games-room in-view"><ChessClub/></main>
</PlayerProvider>;
