import {Maybe, maybe, not} from '@ryandur/sand';
import {reducers} from '@components/store';
import {unions} from '@components/unions';
import type {EdgeBannerChange} from './edgeBannerChange';

const travels = ['down', 'up', 'left', 'right'] as const;

export type Travel = typeof travels[number];

const news = ['Saved.', 'Copied.', 'Sent.', 'Synced.'] as const;

type News = typeof news[number];

export type EdgeBanner = {readonly arrival: number; readonly news: News; readonly open: boolean};

type NextFocus = {readonly type: 'dismissal'; readonly arrival: number} | {readonly type: 'save'};

export type RaisedBanners = {readonly banners: readonly EdgeBanner[]; readonly nextFocus?: NextFocus};

const isOpen = (banner: EdgeBanner): boolean => banner.open;

const nextToOpen = (banners: readonly EdgeBanner[]): Maybe<News> => {
  const open = banners.filter(isOpen);
  const newest = Math.max(...open.map(banner => banner.arrival));
  const last = maybe(open.find(banner => banner.arrival === newest))
    .map(banner => news.indexOf(banner.news)).orElse(-1);
  const closed = news.filter(item => not(open.some(banner => banner.news === item)));
  return maybe(closed.find(item => news.indexOf(item) > last)).or(() => maybe(closed[0]));
};

const newestFirst = (travel: Travel): boolean => travel === 'up' || travel === 'left';

const isSideways = (travel: Travel): boolean => travel === 'left' || travel === 'right';

const nextArrival = (banners: readonly EdgeBanner[]): number =>
  Math.max(-1, ...banners.map(banner => banner.arrival)) + 1;

const bannersWithNewest = (
  travel: Travel, banners: readonly EdgeBanner[], opening: EdgeBanner
): readonly EdgeBanner[] =>
  newestFirst(travel) ? [opening, ...banners] : [...banners, opening];

const bannersWithNext = (banners: readonly EdgeBanner[], travel: Travel): readonly EdgeBanner[] =>
  nextToOpen(banners)
    .map(opening => bannersWithNewest(travel, banners, {arrival: nextArrival(banners), news: opening, open: true}))
    .orElse(banners);

const closing = (banners: readonly EdgeBanner[], closed: EdgeBanner): readonly EdgeBanner[] =>
  banners.map(banner => banner.arrival === closed.arrival ? {...banner, open: false} : banner);

const nextOpen = (banners: readonly EdgeBanner[], closed: EdgeBanner): Maybe<EdgeBanner> => {
  const at = banners.findIndex(banner => banner.arrival === closed.arrival);
  return maybe(banners.slice(at + 1).find(isOpen)).or(() => maybe(banners.slice(0, at).reverse().find(isOpen)));
};

const focusedAfter = (banners: readonly EdgeBanner[], closed: EdgeBanner): NextFocus =>
  nextOpen(banners, closed).map(({arrival}): NextFocus => ({type: 'dismissal', arrival})).orElse({type: 'save'});

const initial: RaisedBanners = {banners: []};

const reduce = reducers.from<RaisedBanners, EdgeBannerChange>({
  openedNext: (raised, {travel}): RaisedBanners => ({...raised, banners: bannersWithNext(raised.banners, travel)}),
  closed: (raised, {banner}): RaisedBanners => ({...raised, banners: closing(raised.banners, banner)}),
  carried: (raised): RaisedBanners => ({
    ...raised, banners: [...raised.banners, {arrival: nextArrival(raised.banners), news: news[0], open: true}]
  }),
  emptied: (): RaisedBanners => initial,
  focusHandedOn: ({banners}, {from}): RaisedBanners => ({banners, nextFocus: focusedAfter(banners, from)}),
  focusGiven: ({banners}): RaisedBanners => ({banners})
});

const saveIsNext = ({nextFocus}: RaisedBanners): boolean => maybe(nextFocus)
  .mBind(next => unions.someCaseOf(next, {save: (): boolean => true})).orElse(false);

const dismissalIsNext = ({nextFocus}: RaisedBanners, banner: EdgeBanner): boolean => maybe(nextFocus)
  .mBind(next => unions.someCaseOf(next, {dismissal: ({arrival}): boolean => arrival === banner.arrival}))
  .orElse(false);

export const edgeBanners = {travels, initial, reduce, newestFirst, isSideways, saveIsNext, dismissalIsNext};
