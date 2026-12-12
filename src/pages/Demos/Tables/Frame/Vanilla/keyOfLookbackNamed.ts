import {maybe} from '@ryandur/sand';
import {Measures} from '@pages/Demos/Market';

export const keyOfLookbackNamed = (rows: readonly Measures[]) => (name: string): string =>
  maybe(rows.find(({lookback}) => lookback.display === name)).map(({lookback}) => lookback.key).orElse(name);
