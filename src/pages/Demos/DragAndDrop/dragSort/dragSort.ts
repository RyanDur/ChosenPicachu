import {Maybe, not, nothing, some} from '@ryandur/sand';
import {arrays} from '@components';
import {reducers} from '@components/store';
import {DragSortChange} from './dragSortChange';
import {Places, SlideStarts, slideStarts} from '../itemSlide';

export type Outcome = 'moved' | 'stayed' | 'went back';

export type Report = {readonly item: string; readonly landedAt: number; readonly outcome: Outcome};

export type HeldItem = {readonly item: string; readonly pictureTaken: boolean};

export type DragSort = {
  readonly order: readonly string[];
  readonly held: Maybe<HeldItem>;
  readonly orderToPutBack: Maybe<readonly string[]>;
  readonly report: Maybe<Report>;
  readonly slideStarts: SlideStarts;
  readonly slidesThisDragStarted: readonly string[];
  readonly gripped: Maybe<string>;
};

type Start = {readonly items: Iterable<string>};

const initial = ({items}: Start): DragSort =>
  ({
    order: [...items],
    held: nothing(),
    orderToPutBack: nothing(),
    report: nothing(),
    slideStarts: {},
    slidesThisDragStarted: [],
    gripped: nothing()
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
  slideStarts: slideStarts.begun(sort.slideStarts, starts)
});

const stayed = (sort: DragSort, item: string): DragSort =>
  ({...sort, report: some<Report>({item, landedAt: sort.order.indexOf(item), outcome: 'stayed'})});

const sliding = (sort: DragSort, item: string): boolean => not(slideStarts.underway(sort.slideStarts, item).isNothing);

const tradedPast = (sort: DragSort, item: string, at: number): DragSort => {
  const places = slideStarts.afterCrossing(sort.order, item, sort.order[at]);
  return {
    ...moved(sort, item, arrays.moveToIndex(at, item, sort.order), places),
    slidesThisDragStarted: [...sort.slidesThisDragStarted, ...Object.keys(places)]
  };
};

const crossed = (sort: DragSort, at: number): DragSort => {
  const neighbor = sort.order[at];
  return sort.held
    .map(({item}) => neighbor === item || slideStarts.isBlocked(sort.slideStarts, sort.order, item, neighbor)
      ? sort
      : tradedPast(sort, item, at))
    .orElse(sort);
};

const stepped = (sort: DragSort, item: string, step: 1 | -1): DragSort => {
  const from = sort.order.indexOf(item);
  const to = Math.min(Math.max(from + step, 0), sort.order.length - 1);
  if (to === from) return stayed(sort, item);
  return sliding(sort, item) || sliding(sort, sort.order[to])
    ? stayed(sort, item)
    : moved(
      sort, item, arrays.moveToIndex(to, item, sort.order), slideStarts.afterKeyboardStep(sort.order, item, step)
    );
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

const reduce = reducers.from<DragSort, DragSortChange>({
  lifted: (sort, {item}): DragSort => lifted(sort, item),
  pictureTaken: (sort): DragSort => ({...sort, held: sort.held.map(held => ({...held, pictureTaken: true}))}),
  dropped: (sort): DragSort => ({...sort, orderToPutBack: nothing()}),
  released: (sort): DragSort => released(sort),
  crossed: (sort, {at}): DragSort => crossed(sort, at),
  stepped: (sort, {item, step}): DragSort => stepped(sort, item, step),
  slid: (sort, {item}): DragSort => ({...sort, slideStarts: slideStarts.ended(sort.slideStarts, item)}),
  gripped: (sort, {item}): DragSort => ({...sort, gripped: some(item)}),
  gripEnded: (sort): DragSort => ({...sort, gripped: nothing()})
});

const accepts = (held: Maybe<HeldItem>): boolean => not(held.isNothing);

const isGripped = ({gripped}: DragSort, item: string): boolean =>
  gripped.map(pressed => pressed === item).orElse(false);

const isLeftBehind = ({held}: DragSort, item: string): boolean =>
  held.map(lift => lift.pictureTaken && lift.item === item).orElse(false);

export const dragSort = {initial, reduce, accepts, isGripped, isLeftBehind};
