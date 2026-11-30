import {FC} from 'react';
import {PillGlider} from '@components/PillGlider';
import {useControls} from './useControls';
import {dialChoices} from './dial-choices';

export const ChartDial: FC = () => {
  const {chart, change} = useControls();
  return <PillGlider label="The chart this tutorial builds"
    name="chart"
    choices={dialChoices.chart}
    chosen={chart}
    onChosen={next => change({chart: next})}/>;
};
