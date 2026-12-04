import {FC} from 'react';
import {centeredMainLook, Header, PageError} from '@page';
import {UsersPage} from './UsersPage';
import {usersListing} from './users-listing';

const header = <Header pageName="Users" listed={usersListing}/>;

export const ErrorBoundary: FC = () => <>{header}<main className={centeredMainLook}><PageError/></main></>;

export const Room: FC = () => <>{header}<main className={centeredMainLook}><UsersPage/></main></>;
