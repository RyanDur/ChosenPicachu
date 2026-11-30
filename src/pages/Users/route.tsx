import {FC} from 'react';
import {centeredMainLook, Header, PageError} from '@page';
import {UsersPage} from './UsersPage';
import names from '@navigation/names.json';

const header = <Header pageName="Users" listed={names.users}/>;

export const ErrorBoundary: FC = () => <>{header}<main className={centeredMainLook}><PageError/></main></>;

export const Room: FC = () => <>{header}<main className={centeredMainLook}><UsersPage/></main></>;
