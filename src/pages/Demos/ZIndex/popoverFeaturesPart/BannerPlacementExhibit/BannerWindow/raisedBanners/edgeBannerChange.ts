import {actions} from '@components/store';
import type {Travel} from '../../travels';
import type {EdgeBanner} from './edgeBanners';

type OpenedNext = {readonly type: 'openedNext'; readonly travel: Travel};
type Closed = {readonly type: 'closed'; readonly banner: EdgeBanner};
type Carried = {readonly type: 'carried'};
type Emptied = {readonly type: 'emptied'};
type FocusHandedOn = {readonly type: 'focusHandedOn'; readonly from: EdgeBanner};
type FocusGiven = {readonly type: 'focusGiven'};

export type EdgeBannerChange = OpenedNext | Closed | Carried | Emptied | FocusHandedOn | FocusGiven;

const change = actions.creatorsOf<EdgeBannerChange>();

export const edgeBannerChange = {
  openedNext: change('openedNext'),
  closed: change('closed'),
  carried: change('carried'),
  emptied: change('emptied'),
  focusHandedOn: change('focusHandedOn'),
  focusGiven: change('focusGiven')
};
