import {useHref} from 'react-router';
import {has, Maybe, nothing, some} from '@ryandur/sand';
import {useHydration} from '@components';
import {usePage} from '@page/pageWindow';
import {useCarriedAddress} from '@navigation/searchParams';
import {useDeskAddress} from './useDeskAddress';

type DeskLink = {
  whole: Maybe<string>;
  shown: string;
};

export const useDeskLink = (): DeskLink => {
  const {origin} = usePage();
  const {to, leaving} = useDeskAddress();
  const here = useHref(useCarriedAddress().without(leaving).toward(to).address);
  const whole = useHydration() && has(origin) ? some(`${origin}${here}`) : nothing();
  return {whole, shown: whole.orElse(here)};
};
