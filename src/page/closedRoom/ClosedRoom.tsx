import {FC} from 'react';
import {closedListings} from './closedListings';
import {Header} from '../Header';
import {PageError} from './PageError';

export const ClosedRoom: FC = () =>
  <>
    <Header pageName="Closed room" listed={closedListings.room}/>
    <main className="app-main field"><PageError/></main>
  </>;
