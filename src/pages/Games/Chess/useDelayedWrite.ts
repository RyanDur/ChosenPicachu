import {useEffect, useEffectEvent} from 'react';
import {maybe} from '@ryandur/sand';
import {usePageTime} from '@page/pageTime';
import {stillnessMilliseconds} from './stillnessMilliseconds';

export const useDelayedWrite = <Unwritten,>(writes: () => void, unwritten?: Unwritten): void => {
  const time = usePageTime();
  const delayedWrite = useEffectEvent(writes);

  useEffect(() => maybe(unwritten)
    .map(() => time.after(stillnessMilliseconds, () => delayedWrite()))
    .orElse(() => undefined), [unwritten, time]);
};
