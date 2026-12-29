import {FC} from 'react';
import {PillGlider} from '@components/PillGlider';
import {useChosenChart} from '../useChosenChart';
import {dialChoices} from './dialChoices';

export const ChartDial: FC = () => {
  const {kind, choose} = useChosenChart();
  return <PillGlider name="builds"
    choices={dialChoices.builds}
    chosen={kind}
    onChosen={choose}/>;
};
