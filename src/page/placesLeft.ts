import {matchPath} from 'react-router';
import {Maybe, maybe} from '@ryandur/sand';
import {Paths} from '@navigation';
import {practiceAddress} from '@pages/Practice';
import {demoPages} from '@pages/Demos';

export const placesLeft = {
  inPractice: (place: string): Maybe<string> =>
    maybe(matchPath(Paths.practiceTab, place)?.params.concern)
      .mBind(practiceAddress.concernFromSegment)
      .map(practiceAddress.of),
  inTheDemos: (place: string): Maybe<string> => demoPages.at(place).map(() => place)
};
