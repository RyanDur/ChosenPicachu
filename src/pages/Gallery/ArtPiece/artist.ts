import {maybe} from '@ryandur/sand';
import {Art} from '@components/museums';

export const artist = {
  of: ({artistInfo}: Art) => ({
    namedOr: (unnamed: string): string => maybe(artistInfo).orElse(unnamed)
  })
};
