import {useHref} from 'react-router';
import {maybe, Maybe, nothing} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {useHydrated} from '@components';
import {useCarriedAddress} from '@navigation/search-params';
import {useDeskAddress} from './useDeskAddress';

export const useDeskLink = (): Maybe<string> => {
  const {origin} = useEnvironment();
  const {to, leaving} = useDeskAddress();
  const here = useHref(useCarriedAddress().without(leaving).toward(to).address);
  return useHydrated() ? maybe(origin).map(site => `${site}${here}`) : nothing();
};
