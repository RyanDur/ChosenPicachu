import {matchPath} from 'react-router';
import {Maybe, maybe} from '@ryandur/sand';
import {Paths} from '@navigation';
import {practiceAddress} from '@pages/Practice';
import {demoPages} from '@pages/Demos';

const inPractice = (place: string): Maybe<string> =>
  maybe(matchPath(Paths.practiceTab, place)?.params.concern)
    .mBind(practiceAddress.concernFromSegment)
    .map(practiceAddress.of);

const inTheDemos = (place: string): Maybe<string> => demoPages.shownAt(place).map(() => place);

const readers = new Map<string, (place: string) => Maybe<string>>([
  [Paths.practice, inPractice],
  [Paths.demos, inTheDemos]
]);

export const placesLeft = {
  onTabbedPage: (tabbedPage: string, place: string): Maybe<string> =>
    maybe(readers.get(tabbedPage)).mBind(read => read(place))
};
