import {FC, PropsWithChildren} from 'react';
import {ExhibitRank} from './Exhibit';
import {PartsLayout} from './PartsLayout';
import './PartPage.css';

export const PartSection: FC<PropsWithChildren> = ({children}) =>
  <section className="part-page">
    <ExhibitRank.Provider value={3}>
      <PartsLayout>{children}</PartsLayout>
    </ExhibitRank.Provider>
  </section>;
