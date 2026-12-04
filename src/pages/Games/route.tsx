import {FC} from 'react';
import {centeredMainLook, Header, mainLook, PageError} from '@page';
import {gamesListing} from './games-listing';
import {GamesPage} from './GamesPage';

const header = <Header pageName="Play Games" listed={gamesListing}/>;

export const ErrorBoundary: FC = () => <>{header}<main className={centeredMainLook}><PageError/></main></>;

export const Room: FC = () => <>{header}<main className={mainLook}><GamesPage/></main></>;
