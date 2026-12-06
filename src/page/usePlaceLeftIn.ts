import {Maybe} from '@ryandur/sand';
import {decodedChoices, placesKept, useDecodedSearchParams} from '@navigation/search-params';
import {placesLeft} from './placesLeft';

export const usePlaceLeftIn = (tabbedPage: string): Maybe<string> => {
  const left = decodedChoices.pickedFrom(placesKept.names, useDecodedSearchParams(placesKept.decoders));
  return placesKept.leftIn(tabbedPage, left).mBind(place => placesLeft.onTabbedPage(tabbedPage, place));
};
