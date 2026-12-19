import {FC, useEffect, useState} from 'react';
import {not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {useDecodedSearchParams} from '@navigation/search-params';
import {numberParam} from '../numberParam';

export const StartedAgainOnceHydrated: FC = () => {
  const {without} = useDecodedSearchParams({'demos-buckets': numberParam});
  const hydrated = useHydrated();
  const [startedAgain, startAgain] = useState(false);
  useEffect(() => {
    if (hydrated && not(startedAgain)) {
      startAgain(true);
      without(['demos-buckets'], {flushSync: false});
    }
  }, [hydrated, startedAgain, without]);
  return null;
};
