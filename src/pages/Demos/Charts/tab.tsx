import {FC, ReactElement} from 'react';
import {PageWithParts} from '../PageWithParts';
import {ChartsIntroduction} from './Introduction';
import {Workspace} from './Workspace';
import {ChartsTutorial} from './Tutorial';
import {ChartPage} from './ChartPage';
import {DrawTheChart} from './DrawTheChart';
import {TheWorkspace} from './TheWorkspace';
import {chartKinds} from './chart-kinds';
import {chartsBook} from './charts-book';
import {useShownPart} from './useShownPart';

export const Room: FC = () => {
  return useShownPart().either(
    (part): ReactElement => {
      if (chartKinds.is(part)) return <ChartPage kind={part}/>;
      switch (part) {
        case chartsBook.drawTheChart:
          return <DrawTheChart/>;
        case chartsBook.theWorkspace:
          return <TheWorkspace/>;
      }
    },
    () => <PageWithParts>
      <ChartsIntroduction/>
      <Workspace/>
      <ChartsTutorial/>
    </PageWithParts>);
};
