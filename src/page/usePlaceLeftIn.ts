import {Maybe} from '@ryandur/sand';
import {placesKept, useSearchParamsOnceHydrated} from '@navigation/search-params';
import {placesLeft} from './placesLeft';

export const usePlaceLeftIn = (section: string): Maybe<string> =>
  placesKept.leftIn(section, useSearchParamsOnceHydrated()).mBind(place => placesLeft.inSection(section, place));
