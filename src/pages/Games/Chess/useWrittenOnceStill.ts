import {useEffect, useEffectEvent} from 'react';
import {maybe} from '@ryandur/sand';

const millisecondsUntilStill = 200;

export const useWrittenOnceStill = <Unwritten,>(writes: () => void, unwritten?: Unwritten): void => {
  const writesOnceStill = useEffectEvent(writes);

  useEffect(() => {
    const still = maybe(unwritten)
      .map(() => setTimeout(() => writesOnceStill(), millisecondsUntilStill))
      .orElse(undefined);
    return () => clearTimeout(still);
  }, [unwritten]);
};
