import {FC} from 'react';
import {Header, PageError} from '@page';
import {gamesListing} from './games-listing';
import {PlayerContext, PlayerSeat} from './Chess/lichess';
import {GamesPage} from './GamesPage';
import './GamesRoom.css';

export const ErrorBoundary: FC = () => <>
  <Header pageName="Games" listed={gamesListing}/>
  <main className="app-main field"><PageError/></main>
</>;

export const Room: FC = () => <PlayerContext>
  <Header pageName="Games" listed={gamesListing}><PlayerSeat/></Header>
  <main className="app-main games-room in-view"><GamesPage/></main>
</PlayerContext>;
