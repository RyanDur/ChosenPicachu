import {useEffect, useEffectEvent} from 'react';
import {usePageTime} from '@page/pageTime';

const longestInMilliseconds = 5000;

export const useWaitForLichess = (isWaiting: boolean, onRunOut: () => void): void => {
  const time = usePageTime();
  const runsOut = useEffectEvent(onRunOut);

  useEffect(
    () => isWaiting ? time.after(longestInMilliseconds, () => runsOut()) : undefined,
    [isWaiting, time]
  );
};
