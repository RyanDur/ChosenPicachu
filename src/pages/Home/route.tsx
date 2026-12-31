import {FC} from 'react';
import {Header} from '@page/Header';
import {PageError} from '@page/closedRoom';
import {homeListing} from './homeListing';
import {HomePage} from './HomePage';

const header = <Header pageName="The three languages" listed={homeListing}/>;

export const ErrorBoundary: FC = () => <>{header}<main className="app-main field in-view"><PageError/></main></>;

export const Room: FC = () => <>{header}<main className="app-main field in-view"><HomePage/></main></>;
