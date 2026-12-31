import {FC, useEffect, useEffectEvent} from 'react';
import {useHydration} from '@components';
import {numberParam, useDecodedSearchParams} from '@navigation/searchParams';

export const HydratedReset: FC = () => {
  const {without} = useDecodedSearchParams({'demos-buckets': numberParam});
  const hydrated = useHydration();
  const dropsBuckets = useEffectEvent(() => without(['demos-buckets']));
  useEffect(() => {
    if (hydrated) dropsBuckets();
  }, [hydrated]);
  return null;
};
