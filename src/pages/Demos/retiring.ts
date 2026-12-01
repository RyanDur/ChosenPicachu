import {not} from '@ryandur/sand';
import {addressQuery} from '@navigation/search-params';

export type Retiring = {
  readonly named: (name: string) => boolean;
  readonly searchWithout: (params: URLSearchParams) => string;
};

export const retiring = (names: readonly string[]): Retiring => {
  const named = (name: string): boolean => names.includes(name);
  return {
    named,
    searchWithout: params => addressQuery.from(new URLSearchParams([...params].filter(([name]) => not(named(name)))))
  };
};
