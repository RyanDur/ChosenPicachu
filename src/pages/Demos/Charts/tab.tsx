import {FC} from 'react';
import {useEnvironment} from '@environment';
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
  const {tradeProduct} = useEnvironment();

  return useShownPart().either(
    part => {
      if (chartKinds.is(part)) return <ChartPage kind={part}/>;
      return part === chartsBook.theWorkspace ? <TheWorkspace/> : <DrawTheChart/>;
    },
    () => <PageWithParts>
      <ChartsIntroduction/>
      <Workspace product={tradeProduct}/>
      <ChartsTutorial/>
    </PageWithParts>);
};
