import {FC} from 'react';
import {Header, mainLook, PageError} from '@page';
import names from '@navigation/names.json';
import {HomePage} from './HomePage';

const header = <Header pageName="The three languages" listed={names.home}/>;

export const ErrorBoundary: FC = () => <>{header}<main className={mainLook}><PageError/></main></>;

export const Room: FC = () => <>{header}<main className={mainLook}><HomePage/></main></>;
