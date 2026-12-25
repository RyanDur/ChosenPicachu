import {FC} from 'react';
import {PillGlider} from '@components/PillGlider';
import {useControls} from './useControls';
import {dialChoices} from './dial-choices';

export const ChartDial: FC = () => {
  const {builds, change} = useControls();
  return <PillGlider label="The chart this tutorial builds" pills="even"
    name="builds"
    choices={dialChoices.builds}
    chosen={builds}
    onChosen={next => change({builds: next})}/>;
};
