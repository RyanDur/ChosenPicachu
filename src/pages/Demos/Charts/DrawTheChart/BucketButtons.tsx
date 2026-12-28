import {FC, PropsWithChildren} from 'react';
import {not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {DemoButton} from '@pages/Demos/DemoButton';
import '@pages/Demos/ControlRow.css';
import {useBuckets} from './useBuckets';
import '@pages/Demos/LittleButton.css';

export const BucketButtons: FC<PropsWithChildren> = ({children}) => {
  const {allDrawn, addTheNextBucket, startAgain} = useBuckets();
  const waiting = not(useHydrated());
  return <fieldset className="control-row">
    <legend className="drawn-legend">The trades, in buckets of time</legend>
    <DemoButton type="button" onClick={addTheNextBucket} disabled={waiting} aria-disabled={allDrawn}
      className="little-button button card-pressable ink attentive caption smoked-while-disabled">add the next
      bucket</DemoButton>
    <DemoButton type="button" onClick={startAgain} disabled={waiting} className="little-button button card-pressable ink attentive caption smoked-while-disabled">start
      again</DemoButton>
    {children}
  </fieldset>;
};
