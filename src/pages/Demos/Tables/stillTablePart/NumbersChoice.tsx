import {FC} from 'react';
import {not} from '@ryandur/sand';
import {useHydration} from '@components';
import {DemoButton} from '@pages/Demos/DemoButton';
import {useControls} from '../../readerSettings/useControls';
import {numberSets} from '../builds/StillTable';
import '@pages/Demos/ControlRow.css';
import '@pages/Demos/LittleButton.css';

export const NumbersChoice: FC = () => {
  const {numbers, change} = useControls();
  return <fieldset className="control-row">
    <legend className="drawn-legend">The numbers</legend>
    <DemoButton type="button" disabled={not(useHydration())} className="little-button button little-pressable attentive smoked-while-disabled"
      onClick={() => change({numbers: numberSets.after[numbers]})}>show other numbers</DemoButton>
    <output aria-label="the numbers shown" className="caption">{numberSets.named[numbers]}</output>
  </fieldset>;
};
