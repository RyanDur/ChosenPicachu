import {Banner, BannerChange} from './bannerChange';
import {Placement, unplaced} from './placement';
import {reducers} from '@components/store';

export type News = {
  readonly banners: readonly Banner[];
  readonly placement: Placement;
};

const initial: News = {banners: [], placement: unplaced};

const reduce = reducers.from<News, BannerChange>({
  raised: (news, {banner}): News => news.banners.some(({message}) => message === banner.message)
    ? news
    : {...news, banners: [...news.banners, banner]},
  dismissed: (news, {id}): News => ({
    ...news,
    banners: news.banners.map(shown => shown.id === id ? {...shown, leaving: true} : shown)
  }),
  lowered: (news, {id}): News => ({...news, banners: news.banners.filter(shown => shown.id !== id)}),
  withdrawn: (news, {message}): News => ({...news, banners: news.banners.filter(shown => shown.message !== message)}),
  placed: (news, {placement}): News => ({...news, placement}),
  unplaced: (news): News => ({...news, placement: unplaced})
});

export const bannerNews = {initial, reduce};
