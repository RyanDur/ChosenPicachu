import {not} from '@ryandur/sand';

export const queryWithout = (names: readonly string[], shown: URLSearchParams): URLSearchParams =>
  new URLSearchParams([...shown].filter(([name]) => not(names.includes(name))));
