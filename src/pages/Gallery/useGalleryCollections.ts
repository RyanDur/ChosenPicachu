import {useMemo} from 'react';
import {Collections, collections} from '@components/museums';
import {useEnvironment} from '@environment';

export const useGalleryCollections = (): Collections => {
  const environment = useEnvironment();
  return useMemo(() => collections(environment), [environment]);
};
