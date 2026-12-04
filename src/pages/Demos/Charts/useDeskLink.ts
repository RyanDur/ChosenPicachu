import {useHref} from 'react-router';
import {maybe, Maybe, nothing} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {useHydrated} from '@components';
import {useCarriedAddress} from '@navigation/search-params';
import {useDeskAddress} from './useDeskAddress';

type DeskLink = {
  whole: Maybe<string>;
  shown: string;
};

export const useDeskLink = (): DeskLink => {
  const {origin} = useEnvironment();
  const {to, leaving} = useDeskAddress();
  const here = useHref(useCarriedAddress().without(leaving).toward(to).address);
  const whole = useHydrated() ? maybe(origin).map(site => `${site}${here}`) : nothing();
  return {whole, shown: whole.orElse(here)};
};
