import {matchPath} from 'react-router';
import {is, Maybe, maybe} from '@ryandur/sand';
import {Paths} from '../Paths';

const named = new Map<string, string>([
  [Paths.demos, 'demos-place'],
  [Paths.practice, 'practice-place']
]);

const inside = (section: string, pathname: string): boolean => is(matchPath({path: section, end: false}, pathname));

const carriedOn = (shown: URLSearchParams, from: string, to: string): URLSearchParams => {
  const carried = new URLSearchParams(shown);
  named.forEach((name, section) => {
    if (inside(section, to) && to !== section) carried.delete(name);
    else if (inside(section, from) && from !== section) carried.set(name, from.slice(section.length).replace(/\/$/, ''));
  });
  return carried;
};

const arrivedIn = (section: string, shown: URLSearchParams): URLSearchParams => {
  const arrived = new URLSearchParams(shown);
  maybe(named.get(section)).map(name => arrived.delete(name));
  return arrived;
};

const leftIn = (section: string, shown: URLSearchParams): Maybe<string> =>
  maybe(named.get(section)).mBind(name => maybe(shown.get(name))).map(place => `${section}${place}/`);

export const placesKept = {carriedOn, arrivedIn, leftIn, names: [...named.values()]};
