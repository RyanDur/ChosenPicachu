import {Maybe} from '@ryandur/sand';
import {placesKept, useDecodedSearchParams} from '@navigation/search-params';
import {placesLeft} from './placesLeft';

export const usePlaceLeftIn = (tabbedPage: string): Maybe<string> =>
  placesKept.leftIn(tabbedPage, useDecodedSearchParams(placesKept.decoders))
    .mBind(place => placesLeft.onTabbedPage(tabbedPage, place));
