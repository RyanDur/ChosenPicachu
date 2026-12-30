import {ids} from '@components';
import {actions} from '@components/store';
import {Placement} from './defaultPlacement';

export type Banner = {
  readonly id: string;
  readonly message: string;
  readonly leaving: boolean;
};

type BannerRaised = {readonly type: 'raised'; readonly banner: Banner};
type BannerDismissed = {readonly type: 'dismissed'; readonly id: string};
type BannerLowered = {readonly type: 'lowered'; readonly id: string};
type BannerWithdrawn = {readonly type: 'withdrawn'; readonly message: string};
type BannersPlaced = {readonly type: 'placed'; readonly placement: Placement};
type BannersUnplaced = {readonly type: 'unplaced'};

export type BannerChange =
  BannerRaised | BannerDismissed | BannerLowered | BannerWithdrawn | BannersPlaced | BannersUnplaced;

const change = actions.creatorsOf<BannerChange>();

export const bannerChange = {
  raised: (message: string) => change('raised')({banner: {id: ids.fresh(), message, leaving: false}}),
  dismissed: change('dismissed'),
  lowered: change('lowered'),
  withdrawn: change('withdrawn'),
  placed: change('placed'),
  unplaced: change('unplaced')
};
