import {FC} from 'react';
import {useEnvironment} from '@environment';
import {PageWithParts} from '../PageWithParts';
import {ChartsIntroduction} from './Introduction';
import {Workspace} from './Workspace';
import {ChartsTutorial} from './Tutorial';
import {ChartPage} from './ChartPage';
import {DrawTheChart} from './DrawTheChart';
import {chartKinds} from './chart-kinds';
import {useShownPart} from './useShownPart';

export const Room: FC = () => {
  const {tradeProduct} = useEnvironment();

  return useShownPart().either(
    part => chartKinds.is(part) ? <ChartPage kind={part}/> : <DrawTheChart/>,
    () => <PageWithParts>
      <ChartsIntroduction/>
      <Workspace product={tradeProduct}/>
      <ChartsTutorial/>
    </PageWithParts>);
};
