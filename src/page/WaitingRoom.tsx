import {FC} from 'react';
import {homeListing} from '@pages/Home';
import {Header} from './Header';
import {centeredMainLook} from './centeredMainLook';

export const WaitingRoom: FC = () =>
  <>
    <Header pageName="Chosen Picachu" listed={homeListing}/>
    <main className={centeredMainLook}>
      <noscript>
        <p className="paragraph prose">The script draws this page, and it is off. The pages the rail lists are here
          without it.</p>
      </noscript>
    </main>
  </>;
