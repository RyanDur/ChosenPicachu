import {maybe} from '@ryandur/sand';

export type Place = {
  to: string;
  heading?: string;
};

export const places = {
  address: ({to, heading}: Place): string => maybe(heading).map(id => `${to}#${id}`).orElse(to)
};
