import {Maybe, not, nothing, some} from '@ryandur/sand';
import {array} from '@components';
import {unions} from '@components/unions';
import {DragSortChange} from './drag-sort-change';
import {Places, SlideStarts, slideStarts} from './slide-starts';

export type Outcome = 'moved' | 'stayed' | 'went back';

export type Report = {readonly item: string; readonly landedAt: number; readonly outcome: Outcome};

export type Held = {readonly item: string; readonly pictureTaken: boolean};

export type DragSort = {
  readonly order: readonly string[];
  readonly held: Maybe<Held>;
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

const tradedPast = (sort: DragSort, item: string, at: number): DragSort => {
  const places = slideStarts.afterCrossing(sort.order, item, sort.order[at]);
  return {
    ...moved(sort, item, array.moveToIndex(at, item, sort.order), places),
    slidesThisDragStarted: [...sort.slidesThisDragStarted, ...Object.keys(places)]
  };
};

const crossed = (sort: DragSort, at: number): DragSort => {
  const neighbor = sort.order[at];
  return sort.held
    .map(({item}) => neighbor === item || slideStarts.slidingInTheWay(sort.slideStarts, sort.order, item, neighbor)
      ? sort
      : tradedPast(sort, item, at))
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
    ? sort.held.map(({item}): Report => ({item, landedAt: order.indexOf(item), outcome: 'went back'}))
    : nothing());

const lifted = (sort: DragSort, item: string): DragSort => ({
  ...sort,
  held: some({item, pictureTaken: false}),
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
  held: nothing(),
  orderToPutBack: nothing(),
  gripped: nothing()
});

const reduce = (sort: DragSort, change: DragSortChange): DragSort => unions.caseOf(change, 'type', {
  lifted: ({item}): DragSort => lifted(sort, item),
  pictureTaken: (): DragSort => ({...sort, held: sort.held.map(held => ({...held, pictureTaken: true}))}),
  dropped: (): DragSort => ({...sort, orderToPutBack: nothing()}),
  released: (): DragSort => released(sort),
  crossed: ({at}): DragSort => crossed(sort, at),
  stepped: ({item, step}): DragSort => stepped(sort, item, step),
  slid: ({item}): DragSort => ({...sort, slideStarts: slideStarts.ended(sort.slideStarts, item)}),
  gripped: ({item}): DragSort => ({...sort, gripped: some(item)}),
  letGo: (): DragSort => ({...sort, gripped: nothing()})
});

const accepts = (held: Maybe<Held>): boolean => not(held.isNothing);

export const dragSort = {initial, reduce, accepts};
