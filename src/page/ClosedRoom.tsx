import {FC} from 'react';
import {closedListings} from './closed-listings';
import {Header} from './Header';
import {centeredMainLook} from './centeredMainLook';
import {PageError} from './PageError';

export const ClosedRoom: FC = () =>
  <>
    <Header pageName="Closed room" listed={closedListings.room}/>
    <main className={centeredMainLook}><PageError/></main>
  </>;
