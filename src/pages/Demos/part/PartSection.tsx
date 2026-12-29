import {FC, PropsWithChildren} from 'react';
import {ExhibitRankContext} from '../Exhibit';
import {PartsLayout} from '../PartsLayout';
import '../PartPage.css';

export const PartSection: FC<PropsWithChildren> = ({children}) =>
  <section className="part-page">
    <ExhibitRankContext.Provider value={3}>
      <PartsLayout>{children}</PartsLayout>
    </ExhibitRankContext.Provider>
  </section>;
