import {Maybe, maybe, not, nothing, some} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {Line, lines} from '@components/samples';
import {SentEvents, sentEvents} from './sentEvents';
import {crossing, PointerPlacement} from '../dragSort';
import {SlideStarts, slideStarts} from '../itemSlide';

export type ThreeItems = {
  readonly order: readonly string[];
  readonly orderAtStart?: readonly string[];
  readonly sent: SentEvents;
  readonly dragOverText?: string;
  readonly slideStarts: SlideStarts;
  readonly slidesThisDragStarted: readonly string[];
  readonly slidesMovedItem: boolean;
};

type HoveredNeighbor = PointerPlacement & {readonly drawnAt: number};

type DragObservation = {readonly hoveredNeighbor?: HoveredNeighbor; readonly dragOverText?: string};

export type ThreeItemsChange =
  | {readonly type: 'started'; readonly on: string}
  | {readonly type: 'pictureTaken'}
  | {readonly type: 'draggedOver'; readonly on: string; readonly observation: DragObservation}
  | {readonly type: 'listExited'}
  | {readonly type: 'dropped'; readonly on: string; readonly carried: Maybe<string>}
  | {readonly type: 'ended'}
  | {readonly type: 'slid'; readonly on: string};

const letters: readonly string[] = ['A', 'B', 'C'];

const markupOpenedBy = (opening: string): Line[] => [
  lines.plain(opening),
  ...letters.map(letter => lines.plain(`  <li draggable="true">${letter}</li>`)),
  lines.plain('</ol>')
];

const markup: Line[] = markupOpenedBy('<ol>');

const change = actions.creatorsOf<ThreeItemsChange>();

const started = change('started');

const pictureTaken: ThreeItemsChange = {type: 'pictureTaken'};

const draggedOver = (on: string, observation: DragObservation = {}) => change('draggedOver')({on, observation});

const listExited: ThreeItemsChange = {type: 'listExited'};

const dropped = change('dropped');

const ended: ThreeItemsChange = {type: 'ended'};

const slid = change('slid');

const untouched = ({slidesMovedItem}: {readonly slidesMovedItem: boolean}): ThreeItems =>
  ({order: letters, sent: sentEvents.none, slideStarts: {}, slidesThisDragStarted: [], slidesMovedItem});

const moved = (order: readonly string[], lifted: string, onto: string): readonly string[] => {
  const without = order.filter(letter => letter !== lifted);
  return [...without.slice(0, order.indexOf(onto)), lifted, ...without.slice(order.indexOf(onto))];
};

const orderAfter = ({order, sent}: ThreeItems, onto: string, carried: Maybe<string>): readonly string[] =>
  carried.map(name => sentEvents.isItemHeld(sent) && order.includes(name) ? moved(order, name, onto) : order)
    .orElse(order);

const orderAtEnd = ({order, orderAtStart, sent}: ThreeItems): readonly string[] =>
  maybe(sent.droppedOn).map(() => order).orElse(maybe(orderAtStart).orElse(order));

const slidesAtEnd = ({slideStarts: starts, slidesThisDragStarted, sent}: ThreeItems): SlideStarts =>
  maybe(sent.droppedOn).map(() => starts).orElse(slideStarts.stopped(starts, slidesThisDragStarted));

const drawnInPlace = (order: readonly string[], neighbor: string, {drawnAt}: HoveredNeighbor): boolean =>
  order.indexOf(neighbor) === drawnAt;

const comesFirst = (order: readonly string[], neighbor: string, held: string): boolean =>
  order.indexOf(neighbor) < order.indexOf(held);

const heldTradingWith = (
  {order, sent, slideStarts: starts}: ThreeItems, neighbor: string, hoveredNeighbor?: HoveredNeighbor
): Maybe<string> =>
  maybe(hoveredNeighbor).mBind(where => sentEvents.itemHeld(sent)
    .mBind(held => held !== neighbor
    && drawnInPlace(order, neighbor, where)
    && not(slideStarts.blockedBySlide(starts, order, held, neighbor))
    && crossing.pastQuarter(comesFirst(order, neighbor, held), where)
      ? some(held)
      : nothing()));

const overNeighbor = (items: ThreeItems, neighbor: string, observation: DragObservation): ThreeItems => {
  const trader = heldTradingWith(items, neighbor, observation.hoveredNeighbor);
  const places = trader.map(held => slideStarts.afterCrossing(items.order, held, neighbor));
  return {
    order: trader.map(held => moved(items.order, held, neighbor)).orElse(items.order),
    orderAtStart: items.orderAtStart,
    dragOverText: observation.dragOverText,
    sent: sentEvents.overOn(items.sent, neighbor),
    slideStarts: places
      .map(passed => items.slidesMovedItem ? slideStarts.begun(items.slideStarts, passed) : items.slideStarts)
      .orElse(items.slideStarts),
    slidesThisDragStarted: places.map(passed => [...items.slidesThisDragStarted, ...Object.keys(passed)])
      .orElse(items.slidesThisDragStarted),
    slidesMovedItem: items.slidesMovedItem
  };
};

const next = reducers.from<ThreeItems, ThreeItemsChange>({
  started: (items, {on}): ThreeItems => ({
    order: items.order,
    orderAtStart: items.order,
    sent: sentEvents.startedOn(on),
    slideStarts: items.slideStarts,
    slidesThisDragStarted: [],
    slidesMovedItem: items.slidesMovedItem
  }),
  pictureTaken: (items): ThreeItems => ({...items, sent: sentEvents.pictureTaken(items.sent)}),
  draggedOver: (items, {on, observation}): ThreeItems => overNeighbor(items, on, observation),
  listExited: (items): ThreeItems => ({...items, sent: sentEvents.listExited(items.sent)}),
  dropped: (items, {on, carried}): ThreeItems => {
    const order = orderAfter(items, on, carried);
    return {
      ...items,
      order,
      sent: sentEvents.droppedOn(items.sent, on),
      slideStarts: items.slidesMovedItem
        ? slideStarts.begun(items.slideStarts, slideStarts.afterDrop(items.order, order))
        : items.slideStarts
    };
  },
  ended: (items): ThreeItems => ({
    order: orderAtEnd(items),
    dragOverText: items.dragOverText,
    sent: sentEvents.ended(items.sent),
    slideStarts: slidesAtEnd(items),
    slidesThisDragStarted: [],
    slidesMovedItem: items.slidesMovedItem
  }),
  slid: (items, {on}): ThreeItems => ({...items, slideStarts: slideStarts.ended(items.slideStarts, on)})
});

export const threeItems = {
  letters, markup, markupOpenedBy, untouched, next,
  started, pictureTaken, draggedOver, listExited, dropped, ended, slid
};
