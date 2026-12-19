import {Maybe} from '@ryandur/sand';
import {decodedChoices} from './decodedChoices';
import {placesKept} from './places-kept';
import {useDecodedSearchParams} from './useDecodedSearchParams';

export const usePlaceLeftIn = (tabbedPage: string, ofPlace: (place: string) => Maybe<string>): Maybe<string> => {
  const left = decodedChoices.pickedFrom(placesKept.names, useDecodedSearchParams(placesKept.decoders));
  return placesKept.leftIn(tabbedPage, left).mBind(ofPlace);
};
