import {Banner, BannerChange} from './bannerChange';
import {Placement, unplaced} from './placement';
import {unions} from '@components/unions';

export type News = {
  readonly banners: readonly Banner[];
  readonly placement: Placement;
};

const initial: News = {banners: [], placement: unplaced};

const reduce = (news: News, change: BannerChange): News => unions.caseOf(change, 'type', {
  raised: ({banner}): News => news.banners.some(({message}) => message === banner.message)
    ? news
    : {...news, banners: [...news.banners, banner]},
  dismissed: ({id}): News => ({
    ...news,
    banners: news.banners.map(shown => shown.id === id ? {...shown, leaving: true} : shown)
  }),
  lowered: ({id}): News => ({...news, banners: news.banners.filter(shown => shown.id !== id)}),
  withdrawn: ({message}): News => ({...news, banners: news.banners.filter(shown => shown.message !== message)}),
  placed: ({placement}): News => ({...news, placement}),
  unplaced: (): News => ({...news, placement: unplaced})
});

export const bannerNews = {initial, reduce};
