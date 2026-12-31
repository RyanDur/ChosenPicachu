import {FC, PropsWithChildren} from 'react';
import {not} from '@ryandur/sand';
import {useControls} from '../../readerSettings/useControls';
import {ChartDial} from './ChartDial';
import {ExhibitRankContext} from '../../Exhibit';
import {PartsHead} from '../../PartsLayout/PartsHead';
import {PartsPanel} from '../../PartsLayout/PartsPanel';
import '../../PartsLayout.css';
import '../../PartPage.css';
import './ChartPartSection.css';

const chartQuestion = 'The chart this tutorial builds';

export const ChartPartSection: FC<PropsWithChildren> = ({children}) => {
  const shown = useControls().parts === 'shown';
  return <section className="part-page">
    <ExhibitRankContext.Provider value={3}>
      <PartsHead>
        {not(shown) && <fieldset className="chart-dial dial">
          <legend className="off-screen">{chartQuestion}</legend>
          <ChartDial/>
        </fieldset>}
      </PartsHead>
      <PartsPanel>
        {shown && <fieldset className="chart-dial dial">
          <legend className="drawn-legend">{chartQuestion}</legend>
          <ChartDial/>
        </fieldset>}
      </PartsPanel>
      <section className="beside-the-parts">{children}</section>
    </ExhibitRankContext.Provider>
  </section>;
};
