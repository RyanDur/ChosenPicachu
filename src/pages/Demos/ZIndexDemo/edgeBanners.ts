import {Maybe, maybe, not} from '@ryandur/sand';
import {unions} from '@components/unions';
import type {EdgeBannerChange} from './edgeBannerChange';

const travels = ['down', 'up', 'left', 'right'] as const;

export type Travel = typeof travels[number];

const news = ['Saved.', 'Copied.', 'Sent.', 'Synced.'] as const;

type News = typeof news[number];

export type EdgeBanner = {readonly arrival: number; readonly news: News; readonly open: boolean};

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

const nextArrival = (banners: readonly EdgeBanner[]): number =>
  Math.max(-1, ...banners.map(banner => banner.arrival)) + 1;

const atTheNewestEnd = (travel: Travel, banners: readonly EdgeBanner[], opening: EdgeBanner): readonly EdgeBanner[] =>
  newestFirst(travel) ? [opening, ...banners] : [...banners, opening];

const withTheNext = (banners: readonly EdgeBanner[], travel: Travel): readonly EdgeBanner[] =>
  nextToOpen(banners)
    .map(opening => atTheNewestEnd(travel, banners, {arrival: nextArrival(banners), news: opening, open: true}))
    .orElse(banners);

const closing = (banners: readonly EdgeBanner[], closed: EdgeBanner): readonly EdgeBanner[] =>
  banners.map(banner => banner.arrival === closed.arrival ? {...banner, open: false} : banner);

const initial: readonly EdgeBanner[] = [];

const reduce = (banners: readonly EdgeBanner[], change: EdgeBannerChange): readonly EdgeBanner[] =>
  unions.caseOf(change, 'type', {
    openedNext: ({travel}): readonly EdgeBanner[] => withTheNext(banners, travel),
    closed: ({banner}): readonly EdgeBanner[] => closing(banners, banner),
    carried: (): readonly EdgeBanner[] => [...banners, {arrival: nextArrival(banners), news: news[0], open: true}],
    emptied: (): readonly EdgeBanner[] => []
  });

const nextOpen = (banners: readonly EdgeBanner[], closed: EdgeBanner): Maybe<number> => {
  const at = banners.indexOf(closed);
  return maybe(banners.slice(at + 1).find(isOpen)).or(() => maybe(banners.slice(0, at).reverse().find(isOpen)))
    .map(banner => banners.indexOf(banner));
};

export const edgeBanners = {travels, initial, reduce, nextOpen, newestFirst};
