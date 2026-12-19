import {Maybe} from '@ryandur/sand';
import {decodedChoices, placesKept, useDecodedSearchParams} from '@navigation/search-params';

export const usePlaceLeftIn = (tabbedPage: string, ofPlace: (place: string) => Maybe<string>): Maybe<string> => {
  const left = decodedChoices.pickedFrom(placesKept.names, useDecodedSearchParams(placesKept.decoders));
  return placesKept.leftIn(tabbedPage, left).mBind(ofPlace);
};
