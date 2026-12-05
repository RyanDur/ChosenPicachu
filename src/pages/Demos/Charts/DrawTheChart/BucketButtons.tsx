import {FC, PropsWithChildren} from 'react';
import {not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {DemoButton} from '@pages/Demos/DemoButton';
import {littleButtonLook} from '@pages/Demos/littleButtonLook';
import {useBuckets} from './useBuckets';

export const BucketButtons: FC<PropsWithChildren> = ({children}) => {
  const {allDrawn, addTheNextBucket, startAgain} = useBuckets();
  const waiting = not(useHydrated());
  return <fieldset className="buckets">
    <legend className="buckets-legend caption uppercase">The trades, in buckets of time</legend>
    <DemoButton type="button" onClick={addTheNextBucket} disabled={waiting} aria-disabled={allDrawn}
      className={littleButtonLook}>add the next bucket</DemoButton>
    <DemoButton type="button" onClick={startAgain} disabled={waiting} className={littleButtonLook}>start
      again</DemoButton>
    {children}
  </fieldset>;
};
