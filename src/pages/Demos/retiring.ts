import {not} from '@ryandur/sand';
import {addressQuery} from '@navigation/search-params';

export type Retiring = {
  readonly named: (name: string) => boolean;
  readonly searchWithout: (params: URLSearchParams) => string;
  readonly and: (other: Retiring) => Retiring;
};

const retiringWhere = (named: (name: string) => boolean): Retiring => ({
  named,
  searchWithout: params =>
    addressQuery.fromParams(new URLSearchParams([...params].filter(([name]) => not(named(name))))),
  and: other => retiringWhere(name => named(name) || other.named(name))
});

export const retiring = (names: readonly string[]): Retiring => retiringWhere(name => names.includes(name));
