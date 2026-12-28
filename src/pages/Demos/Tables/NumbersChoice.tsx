import {FC} from 'react';
import {not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {DemoButton} from '@pages/Demos/DemoButton';
import {useControls} from '../Controls';
import {numberSets} from './Builds/StillTable';
import '@pages/Demos/ControlRow.css';
import '@pages/Demos/LittleButton.css';

export const NumbersChoice: FC = () => {
  const {numbers, change} = useControls();
  return <fieldset className="control-row">
    <legend className="drawn-legend">The numbers</legend>
    <DemoButton type="button" disabled={not(useHydrated())} className="little-button button card-pressable ink attentive caption smoked-while-disabled"
      onClick={() => change({numbers: numberSets.after[numbers]})}>show other numbers</DemoButton>
    <output aria-label="the numbers shown" className="caption">{numberSets.named[numbers]}</output>
  </fieldset>;
};
