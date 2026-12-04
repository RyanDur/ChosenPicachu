type Lifted = {readonly type: 'lifted'; readonly item: string};
type Released = {readonly type: 'released'};
type Crossed = {readonly type: 'crossed'; readonly at: number; readonly neighborComesFirst: boolean};
type Hovered = {readonly type: 'hovered'; readonly at: number};
type LeftTheList = {readonly type: 'leftTheList'};
type Stepped = {readonly type: 'stepped'; readonly item: string; readonly step: 1 | -1};
type Slid = {readonly type: 'slid'; readonly item: string};
type Gripped = {readonly type: 'gripped'; readonly item: string};
type LetGo = {readonly type: 'letGo'};

export type DragSortChange = Lifted | Released | Crossed | Hovered | LeftTheList | Stepped | Slid | Gripped | LetGo;

export const dragSortChange = {
  lifted: (item: string): Lifted => ({type: 'lifted', item}),
  released: (): Released => ({type: 'released'}),
  crossed: (at: number, neighborComesFirst: boolean): Crossed => ({type: 'crossed', at, neighborComesFirst}),
  hovered: (at: number): Hovered => ({type: 'hovered', at}),
  leftTheList: (): LeftTheList => ({type: 'leftTheList'}),
  stepped: (item: string, step: 1 | -1): Stepped => ({type: 'stepped', item, step}),
  slid: (item: string): Slid => ({type: 'slid', item}),
  gripped: (item: string): Gripped => ({type: 'gripped', item}),
  letGo: (): LetGo => ({type: 'letGo'})
};
