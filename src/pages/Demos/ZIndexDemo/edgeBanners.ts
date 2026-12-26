import {Maybe, maybe, not} from '@ryandur/sand';
import {reducers} from '@components/store';
import type {EdgeBannerChange} from './edgeBannerChange';

const travels = ['down', 'up', 'left', 'right'] as const;

export type Travel = typeof travels[number];

const news = ['Saved.', 'Copied.', 'Sent.', 'Synced.'] as const;

type News = typeof news[number];

export type EdgeBanner = {readonly arrival: number; readonly news: News; readonly open: boolean};

export type ArrivedBanners = {readonly arrivals: number; readonly banners: readonly EdgeBanner[]};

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

const atTheNewestEnd = (travel: Travel, banners: readonly EdgeBanner[], opening: EdgeBanner): readonly EdgeBanner[] =>
  newestFirst(travel) ? [opening, ...banners] : [...banners, opening];

const withTheNext = (arrived: ArrivedBanners, travel: Travel): ArrivedBanners =>
  nextToOpen(arrived.banners)
    .map((opening): ArrivedBanners => ({
      arrivals: arrived.arrivals + 1,
      banners: atTheNewestEnd(travel, arrived.banners, {arrival: arrived.arrivals, news: opening, open: true})
    }))
    .orElse(arrived);

const closing = (banners: readonly EdgeBanner[], closed: EdgeBanner): readonly EdgeBanner[] =>
  banners.map(banner => banner.arrival === closed.arrival ? {...banner, open: false} : banner);

const initial: ArrivedBanners = {arrivals: 0, banners: []};

const reduce = reducers.from<ArrivedBanners, EdgeBannerChange>({
  openedNext: (arrived, {travel}): ArrivedBanners => withTheNext(arrived, travel),
  closed: ({arrivals, banners}, {banner}): ArrivedBanners => ({arrivals, banners: closing(banners, banner)}),
  carried: ({arrivals, banners}): ArrivedBanners =>
    ({arrivals: arrivals + 1, banners: [...banners, {arrival: arrivals, news: news[0], open: true}]}),
  emptied: ({arrivals}): ArrivedBanners => ({arrivals, banners: []})
});

const nextOpen = (banners: readonly EdgeBanner[], closed: EdgeBanner): Maybe<number> => {
  const at = banners.indexOf(closed);
  return maybe(banners.slice(at + 1).find(isOpen)).or(() => maybe(banners.slice(0, at).reverse().find(isOpen)))
    .map(banner => banners.indexOf(banner));
};

export const edgeBanners = {travels, initial, reduce, nextOpen, newestFirst};
