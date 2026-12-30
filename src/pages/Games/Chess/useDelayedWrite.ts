import {useEffect, useEffectEvent} from 'react';
import {maybe} from '@ryandur/sand';

const stillnessMilliseconds = 200;

export const useDelayedWrite = <Unwritten,>(writes: () => void, unwritten?: Unwritten): void => {
  const delayedWrite = useEffectEvent(writes);

  useEffect(() => {
    const still = maybe(unwritten)
      .map(() => setTimeout(() => delayedWrite(), stillnessMilliseconds))
      .orElse(undefined);
    return () => clearTimeout(still);
  }, [unwritten]);
};
