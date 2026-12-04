import {matchPath} from 'react-router';
import {is, Maybe, maybe} from '@ryandur/sand';
import {Paths} from '../Paths';

const named = new Map<string, string>([
  [Paths.demos, 'demos-place'],
  [Paths.practice, 'practice-place']
]);

const inside = (tabbedPage: string, pathname: string): boolean =>
  is(matchPath({path: tabbedPage, end: false}, pathname));

const carriedOn = (shown: URLSearchParams, from: string, to: string): URLSearchParams => {
  const carried = new URLSearchParams(shown);
  named.forEach((name, tabbedPage) => {
    if (inside(tabbedPage, to) && to !== tabbedPage) carried.delete(name);
    else if (inside(tabbedPage, from) && from !== tabbedPage) carried.set(name, from.slice(tabbedPage.length).replace(/\/$/, ''));
  });
  return carried;
};

const arrivedIn = (tabbedPage: string, shown: URLSearchParams): URLSearchParams => {
  const arrived = new URLSearchParams(shown);
  maybe(named.get(tabbedPage)).map(name => arrived.delete(name));
  return arrived;
};

const leftIn = (tabbedPage: string, shown: URLSearchParams): Maybe<string> =>
  maybe(named.get(tabbedPage)).mBind(name => maybe(shown.get(name))).map(place => `${tabbedPage}${place}/`);

export const placesKept = {carriedOn, arrivedIn, leftIn, names: [...named.values()]};
