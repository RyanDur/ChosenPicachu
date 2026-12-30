import {maybe} from '@ryandur/sand';
import {Measures} from '@components/market/lookbacks';

export const keyOfLookbackNamed = (rows: readonly Measures[]) => (name: string): string =>
  maybe(rows.find(({lookback}) => lookback.display === name)).map(({lookback}) => lookback.key).orElse(name);
