import {FC, useEffect, useState} from 'react';
import {not} from '@ryandur/sand';
import {useHydration} from '@components';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {numberParam} from '../numberParam';

export const StartedAgainOnceHydrated: FC = () => {
  const {without} = useDecodedSearchParams({'demos-buckets': numberParam});
  const hydrated = useHydration();
  const [startedAgain, startAgain] = useState(false);
  useEffect(() => {
    if (hydrated && not(startedAgain)) {
      startAgain(true);
      without(['demos-buckets']);
    }
  }, [hydrated, startedAgain, without]);
  return null;
};
