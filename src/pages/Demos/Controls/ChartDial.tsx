import {FC} from 'react';
import {PillGlider} from '@components/PillGlider';
import {useControls} from './useControls';
import {dialChoices} from './dial-choices';

const label = 'The chart this tutorial builds';

export const ChartDial: FC<{captioned?: boolean}> = ({captioned = false}) => {
  const {chart, change} = useControls();
  return <>
    {/* The group already carries these words as its name, so a screen reader hears them once. */}
    {captioned && <p className="chart-dial-caption caption uppercase" aria-hidden="true">{label}</p>}
    <PillGlider label={label}
      name="chart"
      choices={dialChoices.chart}
      chosen={chart}
      onChosen={next => change({chart: next})}/>
  </>;
};
