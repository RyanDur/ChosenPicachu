import {Banner, BannerChange} from './bannerChange';
import {Placement, defaultPlacement} from './defaultPlacement';
import {reducers} from '@components/store';

export type BannerNews = {
  readonly banners: readonly Banner[];
  readonly placement: Placement;
};

const initial: BannerNews = {banners: [], placement: defaultPlacement};

const reduce = reducers.from<BannerNews, BannerChange>({
  raised: (news, {banner}): BannerNews => news.banners.some(({message}) => message === banner.message)
    ? news
    : {...news, banners: [...news.banners, banner]},
  dismissed: (news, {id}): BannerNews => ({
    ...news,
    banners: news.banners.map(shown => shown.id === id ? {...shown, leaving: true} : shown)
  }),
  lowered: (news, {id}): BannerNews => ({...news, banners: news.banners.filter(shown => shown.id !== id)}),
  withdrawn: (news, {message}): BannerNews => ({
    ...news,
    banners: news.banners.filter(shown => shown.message !== message)
  }),
  placed: (news, {placement}): BannerNews => ({...news, placement}),
  unplaced: (news): BannerNews => ({...news, placement: defaultPlacement})
});

export const bannerNews = {initial, reduce};
