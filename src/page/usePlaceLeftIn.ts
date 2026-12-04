import {Maybe} from '@ryandur/sand';
import {placesKept, useSearchParamsOnceHydrated} from '@navigation/search-params';
import {placesLeft} from './placesLeft';

export const usePlaceLeftIn = (tabbedPage: string): Maybe<string> =>
  placesKept.leftIn(tabbedPage, useSearchParamsOnceHydrated())
    .mBind(place => placesLeft.onTabbedPage(tabbedPage, place));
