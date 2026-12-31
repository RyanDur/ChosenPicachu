import {FC} from 'react';
import {Header} from '@page/Header';
import {PageError} from '@page/closedRoom';
import {UsersPage} from './UsersPage';
import {usersListing} from './usersListing';

const header = <Header pageName="Users" listed={usersListing}/>;

export const ErrorBoundary: FC = () => <>{header}<main className="app-main field"><PageError/></main></>;

export const Room: FC = () => <>{header}<main className="app-main field"><UsersPage/></main></>;
