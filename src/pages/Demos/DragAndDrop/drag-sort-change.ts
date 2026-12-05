type Lifted = {readonly type: 'lifted'; readonly item: string};
type PictureTaken = {readonly type: 'pictureTaken'};
type Dropped = {readonly type: 'dropped'};
type Released = {readonly type: 'released'};
type Crossed = {readonly type: 'crossed'; readonly at: number; readonly neighborComesFirst: boolean};
type Stepped = {readonly type: 'stepped'; readonly item: string; readonly step: 1 | -1};
type Slid = {readonly type: 'slid'; readonly item: string};
type Gripped = {readonly type: 'gripped'; readonly item: string};
type LetGo = {readonly type: 'letGo'};

export type DragSortChange = Lifted | PictureTaken | Dropped | Released | Crossed | Stepped | Slid | Gripped | LetGo;

export const dragSortChange = {
  lifted: (item: string): Lifted => ({type: 'lifted', item}),
  pictureTaken: (): PictureTaken => ({type: 'pictureTaken'}),
  dropped: (): Dropped => ({type: 'dropped'}),
  released: (): Released => ({type: 'released'}),
  crossed: (at: number, neighborComesFirst: boolean): Crossed => ({type: 'crossed', at, neighborComesFirst}),
  stepped: (item: string, step: 1 | -1): Stepped => ({type: 'stepped', item, step}),
  slid: (item: string): Slid => ({type: 'slid', item}),
  gripped: (item: string): Gripped => ({type: 'gripped', item}),
  letGo: (): LetGo => ({type: 'letGo'})
};
