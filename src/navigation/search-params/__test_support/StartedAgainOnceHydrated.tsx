import {FC, useEffect, useState} from 'react';
import {not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {numberParam, useSearchParamsObject} from '@navigation/search-params';

export const StartedAgainOnceHydrated: FC = () => {
  const {removeSearchParams} = useSearchParamsObject({'demos-buckets': numberParam});
  const hydrated = useHydrated();
  const [startedAgain, startAgain] = useState(false);
  useEffect(() => {
    if (hydrated && not(startedAgain)) {
      startAgain(true);
      removeSearchParams(['demos-buckets']);
    }
  }, [hydrated, startedAgain, removeSearchParams]);
  return null;
};
