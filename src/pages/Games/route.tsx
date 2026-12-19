import {FC} from 'react';
import {centeredMainLook, Header, mainLook, PageError} from '@page';
import {gamesListing} from './games-listing';
import {PlayerContext, PlayerSeat} from './Chess/lichess';
import {GamesPage} from './GamesPage';

const header = <Header pageName="Games" listed={gamesListing}/>;

export const ErrorBoundary: FC = () => <>{header}<main className={centeredMainLook}><PageError/></main></>;

export const Room: FC = () => <PlayerContext>
  <Header pageName="Games" listed={gamesListing}><PlayerSeat/></Header>
  <main className={mainLook}><GamesPage/></main>
</PlayerContext>;
