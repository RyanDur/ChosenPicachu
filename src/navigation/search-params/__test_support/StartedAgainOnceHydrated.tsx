import {FC, useEffect, useState} from 'react';
import {not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {numberParam, useDecodedSearchParams} from '@navigation/search-params';

export const StartedAgainOnceHydrated: FC = () => {
  const {drop} = useDecodedSearchParams({'demos-buckets': numberParam});
  const hydrated = useHydrated();
  const [startedAgain, startAgain] = useState(false);
  useEffect(() => {
    if (hydrated && not(startedAgain)) {
      startAgain(true);
      drop(['demos-buckets']);
    }
  }, [hydrated, startedAgain, drop]);
  return null;
};
