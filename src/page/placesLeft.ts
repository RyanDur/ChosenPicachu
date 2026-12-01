import {matchPath} from 'react-router';
import {Maybe, maybe} from '@ryandur/sand';
import {Paths} from '@navigation';
import {practiceAddress} from '@pages/Practice';

export const placesLeft = {
  inPractice: (place: string): Maybe<string> =>
    maybe(matchPath(Paths.practiceTab, place)?.params.concern)
      .mBind(practiceAddress.concernFromSegment)
      .map(practiceAddress.of)
};
