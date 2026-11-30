import {maybe} from '@ryandur/sand';
import {useLocation} from 'react-router';
import {addressQuery, useSearchParamsOnceHydrated} from '@navigation/search-params';
import {readerSettings} from './ReaderSettings';

export type Place = {
  to: string;
  heading?: string;
};

export const useCarriedAddress = (): ((to: string, heading?: string) => string) => {
  const [shown] = useSearchParamsOnceHydrated();
  const {pathname} = useLocation();
  const settings = addressQuery.from(readerSettings.keptFrom(shown));
  const searchFor = (to: string): string => to === pathname ? addressQuery.from(shown) : settings;
  return (to, heading) => `${to}${searchFor(to)}${maybe(heading).map(id => `#${id}`).orElse('')}`;
};
