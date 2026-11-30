import {FC, PropsWithChildren} from 'react';
import {not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {useBuckets} from './useBuckets';

const bucketButtonLook =
  'little-button button card hairline-outline rounded-corners caption ink attentive smoked-while-disabled reachable';

export const BucketButtons: FC<PropsWithChildren> = ({children}) => {
  const {allDrawn, addTheNextBucket, startAgain} = useBuckets();
  const waiting = not(useHydrated());
  return <fieldset className="buckets">
    <legend className="buckets-legend caption uppercase">The trades, in buckets of time</legend>
    <button type="button" tabIndex={0} onClick={addTheNextBucket} disabled={waiting} aria-disabled={allDrawn}
      className={bucketButtonLook}>add the next bucket</button>
    <button type="button" tabIndex={0} onClick={startAgain} disabled={waiting} className={bucketButtonLook}>start
      again</button>
    {children}
  </fieldset>;
};
