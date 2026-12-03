import {useHref} from 'react-router';
import {maybe, Maybe, nothing} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {useHydrated} from '@components';
import {useDeskAddress} from './useDeskAddress';

export const useDeskLink = (): Maybe<string> => {
  const {origin} = useEnvironment();
  const here = useHref(useDeskAddress().address);
  return useHydrated() ? maybe(origin).map(site => `${site}${here}`) : nothing();
};
