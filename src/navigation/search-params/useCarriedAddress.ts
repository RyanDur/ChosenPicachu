import {maybe} from '@ryandur/sand';
import {addressQuery} from './address-query';
import {useSearchParamsOnceHydrated} from './useSearchParamsOnceHydrated';

export type Place = {
  to: string;
  heading?: string;
};

export const useCarriedAddress = (): ((to: string, heading?: string) => string) => {
  const [shown] = useSearchParamsOnceHydrated();
  const search = addressQuery.from(shown);
  return (to, heading) => `${to}${search}${maybe(heading).map(id => `#${id}`).orElse('')}`;
};
