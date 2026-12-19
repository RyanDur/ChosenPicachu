import {FC} from 'react';
import {centeredMainLook, Header, PageError} from '@page';
import {gamesListing} from './games-listing';
import {PlayerContext, PlayerSeat} from './Chess/lichess';
import {GamesPage} from './GamesPage';

export const ErrorBoundary: FC = () => <>
  <Header pageName="Games" listed={gamesListing}/>
  <main className={centeredMainLook}><PageError/></main>
</>;

export const Room: FC = () => <PlayerContext>
  <Header pageName="Games" listed={gamesListing}><PlayerSeat/></Header>
  <main className="app-main in-view field-before"><GamesPage/></main>
</PlayerContext>;
