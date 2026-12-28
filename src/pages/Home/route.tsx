import {FC} from 'react';
import {Header, PageError} from '@page';
import {homeListing} from './home-listing';
import {HomePage} from './HomePage';

const header = <Header pageName="The three languages" listed={homeListing}/>;

export const ErrorBoundary: FC = () => <>{header}<main className="app-main field in-view"><PageError/></main></>;

export const Room: FC = () => <>{header}<main className="app-main field in-view"><HomePage/></main></>;
