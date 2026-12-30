import {useEffect, useEffectEvent} from 'react';
import {not} from '@ryandur/sand';

const longestInMilliseconds = 5000;

export const useWaitForLichess = (isWaiting: boolean, onRunOut: () => void): void => {
  const runsOut = useEffectEvent(onRunOut);

  useEffect(() => {
    if (not(isWaiting)) return undefined;
    const wait = setTimeout(() => runsOut(), longestInMilliseconds);
    return () => clearTimeout(wait);
  }, [isWaiting]);
};
