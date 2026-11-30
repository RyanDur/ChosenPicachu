import {FC} from 'react';
import names from '@navigation/names.json';
import {Header} from './Header';
import {centeredMainLook} from './centeredMainLook';
import {PageError} from './PageError';

export const ClosedRoom: FC = () =>
  <>
    <Header pageName="Closed room" listed={names.closedRoom}/>
    <main className={centeredMainLook}><PageError/></main>
  </>;
