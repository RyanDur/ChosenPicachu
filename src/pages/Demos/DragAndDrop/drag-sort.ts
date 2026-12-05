import {Maybe, not, nothing, some} from '@ryandur/sand';
import {array} from '@components';
import {DragSortChange} from './drag-sort-change';
import {Places, SlideStarts, slideStarts} from './slide-starts';

export type Outcome = 'moved' | 'stayed' | 'went back';

export type Report = {readonly item: string; readonly landedAt: number; readonly outcome: Outcome};

export type DragSort = {
  readonly order: readonly string[];
  readonly held: Maybe<string>;
  readonly pictureTaken: boolean;
  readonly orderToPutBack: Maybe<readonly string[]>;
  readonly report: Maybe<Report>;
  readonly slideStarts: SlideStarts;
  readonly slidesThisDragStarted: readonly string[];
  readonly gripped: Maybe<string>;
  readonly animated: boolean;
};

type Start = {readonly items: Iterable<string>; readonly animated: boolean};

const initial = ({items, animated}: Start): DragSort =>
  ({
    order: [...items],
    held: nothing(),
    pictureTaken: false,
    orderToPutBack: nothing(),
    report: nothing(),
    slideStarts: {},
    slidesThisDragStarted: [],
    gripped: nothing(),
    animated
  });

const moved = (
  sort: DragSort,
  item: string,
  order: readonly string[],
  starts: Places
): DragSort => ({
  ...sort,
  order,
  report: some<Report>({item, landedAt: order.indexOf(item), outcome: 'moved'}),
  slideStarts: sort.animated ? slideStarts.begun(sort.slideStarts, starts) : {}
});

const stayed = (sort: DragSort, item: string): DragSort =>
  ({...sort, report: some<Report>({item, landedAt: sort.order.indexOf(item), outcome: 'stayed'})});

const sliding = (sort: DragSort, item: string): boolean => not(slideStarts.underway(sort.slideStarts, item).isNothing);

const crossed = (sort: DragSort, at: number, neighborComesFirst: boolean): DragSort => {
  const neighbor = sort.order[at];
  return sort.held
    .map(item => neighbor === item || sliding(sort, item) || sliding(sort, neighbor)
      ? sort
      : {
        ...moved(sort, item, array.moveToIndex(at, item, sort.order),
          slideStarts.afterCrossing(neighbor, neighborComesFirst)),
        slidesThisDragStarted: [...sort.slidesThisDragStarted, neighbor]
      })
    .orElse(sort);
};

const stepped = (sort: DragSort, item: string, step: 1 | -1): DragSort => {
  const from = sort.order.indexOf(item);
  const to = Math.min(Math.max(from + step, 0), sort.order.length - 1);
  if (to === from) return sort;
  return sliding(sort, item) || sliding(sort, sort.order[to])
    ? stayed(sort, item)
    : moved(sort, item, array.moveToIndex(to, item, sort.order), slideStarts.afterKeyboardStep(sort.order, item, step));
};

const changedSince = (before: readonly string[], after: readonly string[]): boolean =>
  before.some((item, at) => after[at] !== item);

const wentBack = (sort: DragSort): Maybe<Report> => sort.orderToPutBack.mBind(order =>
  changedSince(order, sort.order)
    ? sort.held.map((item): Report => ({item, landedAt: order.indexOf(item), outcome: 'went back'}))
    : nothing());

const lifted = (sort: DragSort, item: string): DragSort => ({
  ...sort,
  held: some(item),
  pictureTaken: false,
  orderToPutBack: some(sort.order),
  slidesThisDragStarted: []
});

const released = (sort: DragSort): DragSort => ({
  ...sort,
  order: sort.orderToPutBack.orElse(sort.order),
  report: wentBack(sort).or(() => sort.report),
  slideStarts: wentBack(sort).map(() => slideStarts.stopped(sort.slideStarts, sort.slidesThisDragStarted))
    .orElse(sort.slideStarts),
  slidesThisDragStarted: [],
  pictureTaken: false,
  held: nothing(),
  orderToPutBack: nothing(),
  gripped: nothing()
});

const reduce = (sort: DragSort, change: DragSortChange): DragSort => {
  switch (change.type) {
    case 'lifted': return lifted(sort, change.item);
    case 'pictureTaken': return {...sort, pictureTaken: not(sort.held.isNothing)};
    case 'dropped': return {...sort, orderToPutBack: nothing()};
    case 'released': return released(sort);
    case 'crossed': return crossed(sort, change.at, change.neighborComesFirst);
    case 'stepped': return stepped(sort, change.item, change.step);
    case 'slid': return {...sort, slideStarts: slideStarts.ended(sort.slideStarts, change.item)};
    case 'gripped': return {...sort, gripped: some(change.item)};
    case 'letGo': return {...sort, gripped: nothing()};
  }
};

const accepts = (held: Maybe<string>): boolean => not(held.isNothing);

export const dragSort = {initial, reduce, accepts};
