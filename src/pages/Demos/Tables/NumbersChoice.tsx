import {FC} from 'react';
import {not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {DemoButton} from '@pages/Demos/DemoButton';
import {littleButtonLook} from '@pages/Demos/littleButtonLook';
import {useControls} from '../Controls';
import {numberSets} from './Builds/StillTable';
import './NumbersChoice.css';

export const NumbersChoice: FC = () => {
  const {numbers, change} = useControls();
  return <fieldset className="numbers-choice">
    <legend className="numbers-choice-legend caption uppercase">The numbers</legend>
    <DemoButton type="button" disabled={not(useHydrated())} className={littleButtonLook}
      onClick={() => change({numbers: numberSets.after[numbers]})}>show other numbers</DemoButton>
    <output aria-label="the numbers shown" className="caption">{numberSets.named[numbers]}</output>
  </fieldset>;
};
