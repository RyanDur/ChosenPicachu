import {actions} from '@components/store';
import type {EdgeBanner, Travel} from './edgeBanners';

type OpenedNext = {readonly type: 'openedNext'; readonly travel: Travel};
type Closed = {readonly type: 'closed'; readonly banner: EdgeBanner};
type Carried = {readonly type: 'carried'};
type Emptied = {readonly type: 'emptied'};

export type EdgeBannerChange = OpenedNext | Closed | Carried | Emptied;

const change = actions.creatorsOf<EdgeBannerChange>();

export const edgeBannerChange = {
  openedNext: change('openedNext'),
  closed: change('closed'),
  carried: change('carried'),
  emptied: change('emptied')
};
