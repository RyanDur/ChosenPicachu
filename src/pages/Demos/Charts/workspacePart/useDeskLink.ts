import {useHref} from 'react-router';
import {has, maybe, not} from '@ryandur/sand';
import {useHydration} from '@components';
import {usePage} from '@page/pageWindow';
import {useCarriedAddress} from '@navigation/searchParams';
import {useDeskAddress} from './useDeskAddress';

type DeskLink = {
  readonly shown: string;
  readonly isWhole: () => boolean;
  readonly whenWhole: (give: (link: string) => void) => void;
};

export const useDeskLink = (): DeskLink => {
  const {origin} = usePage();
  const {to, leaving} = useDeskAddress();
  const here = useHref(useCarriedAddress().without(leaving).toward(to).address);
  const whole = maybe(useHydration() && has(origin) ? `${origin}${here}` : undefined);
  return {
    shown: whole.orElse(here),
    isWhole: () => not(whole.isNothing),
    whenWhole: give => void whole.map(give)
  };
};
