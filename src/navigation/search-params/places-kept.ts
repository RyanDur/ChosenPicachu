import {matchPath} from 'react-router';
import {is, Maybe, maybe, not} from '@ryandur/sand';
import {Paths} from '../Paths';
import {addressQuery} from './address-query';

const named = new Map<string, string>([
  [Paths.demos, 'demos-place'],
  [Paths.practice, 'practice-place']
]);

const inside = (tabbedPage: string, pathname: string): boolean =>
  is(matchPath({path: tabbedPage, end: false}, pathname));

const enters = (tabbedPage: string, to: string): boolean => inside(tabbedPage, to) && to !== tabbedPage;

const leaves = (tabbedPage: string, from: string): boolean => inside(tabbedPage, from) && from !== tabbedPage;

const placeIn = (tabbedPage: string, pathname: string): string => pathname.slice(tabbedPage.length).replace(/\/$/, '');

const carriedOn = (shown: URLSearchParams, from: string, to: string): URLSearchParams => {
  const pages = [...named];
  const forgotten = pages.filter(([tabbedPage]) => enters(tabbedPage, to));
  const remembered = pages.filter(([tabbedPage]) => not(enters(tabbedPage, to)) && leaves(tabbedPage, from));
  const rewritten = [...forgotten, ...remembered].map(([, name]) => name);
  const places = remembered.map(([tabbedPage, name]): [string, string] => [name, placeIn(tabbedPage, from)]);
  return new URLSearchParams([...addressQuery.without(rewritten, shown), ...places]);
};

const arrivedIn = (tabbedPage: string, shown: URLSearchParams): URLSearchParams =>
  addressQuery.without(maybe(named.get(tabbedPage)).map(name => [name]).orElse([]), shown);

const leftIn = (tabbedPage: string, shown: URLSearchParams): Maybe<string> =>
  maybe(named.get(tabbedPage)).mBind(name => maybe(shown.get(name))).map(place => `${tabbedPage}${place}/`);

export const placesKept = {carriedOn, arrivedIn, leftIn, names: [...named.values()]};
