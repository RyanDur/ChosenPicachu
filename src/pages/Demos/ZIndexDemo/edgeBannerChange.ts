import type {EdgeBanner, Travel} from './edgeBanners';

type OpenedNext = {readonly type: 'openedNext'; readonly travel: Travel};
type Closed = {readonly type: 'closed'; readonly banner: EdgeBanner};
type Carried = {readonly type: 'carried'};
type Emptied = {readonly type: 'emptied'};

export type EdgeBannerChange = OpenedNext | Closed | Carried | Emptied;

export const edgeBannerChange = {
  openedNext: (travel: Travel): OpenedNext => ({type: 'openedNext', travel}),
  closed: (banner: EdgeBanner): Closed => ({type: 'closed', banner}),
  carried: (): Carried => ({type: 'carried'}),
  emptied: (): Emptied => ({type: 'emptied'})
};
