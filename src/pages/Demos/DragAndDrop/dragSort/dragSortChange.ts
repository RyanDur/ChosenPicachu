import {actions} from '@components/store';
type Lifted = {readonly type: 'lifted'; readonly item: string};
type PictureTaken = {readonly type: 'pictureTaken'};
type Dropped = {readonly type: 'dropped'};
type Released = {readonly type: 'released'};
type Crossed = {readonly type: 'crossed'; readonly at: number};
type Stepped = {readonly type: 'stepped'; readonly item: string; readonly step: 1 | -1};
type Slid = {readonly type: 'slid'; readonly item: string};
type Gripped = {readonly type: 'gripped'; readonly item: string};
type GripEnded = {readonly type: 'gripEnded'};

export type DragSortChange =
  | Lifted | PictureTaken | Dropped | Released | Crossed | Stepped | Slid | Gripped | GripEnded;

const change = actions.creatorsOf<DragSortChange>();

export const dragSortChange = {
  lifted: change('lifted'),
  pictureTaken: change('pictureTaken'),
  dropped: change('dropped'),
  released: change('released'),
  crossed: change('crossed'),
  stepped: change('stepped'),
  slid: change('slid'),
  gripped: change('gripped'),
  gripEnded: change('gripEnded')
};
