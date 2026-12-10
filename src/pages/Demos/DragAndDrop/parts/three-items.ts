import {Maybe, maybe, not, nothing, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Line, lines} from '@pages/Demos/Recipe';
import {EventsSent, eventsSent} from './events-sent';
import {crossing, PointerInBox} from '../crossing';
import {SlideStarts, slideStarts} from '../slide-starts';

export type ThreeItems = {
  readonly order: readonly string[];
  readonly orderAtStart?: readonly string[];
  readonly sent: EventsSent;
  readonly readDuringTheDrag?: string;
  readonly slideStarts: SlideStarts;
  readonly slidesThisDragStarted: readonly string[];
};

type PointerOverNeighbor = PointerInBox & {readonly drawnAt: number};

type PointerAndRead = {readonly pointerOverNeighbor?: PointerOverNeighbor; readonly readDuringTheDrag?: string};

export type Happened =
  | {readonly type: 'started'; readonly on: string}
  | {readonly type: 'pictureTaken'}
  | {readonly type: 'over'; readonly on: string; readonly learned: PointerAndRead}
  | {readonly type: 'leftTheList'}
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

const started = (on: string): Happened => ({type: 'started', on});

const pictureTaken: Happened = {type: 'pictureTaken'};

const over = (on: string, learned: PointerAndRead = {}): Happened => ({type: 'over', on, learned});

const leftTheList: Happened = {type: 'leftTheList'};

const dropped = (on: string, carried: Maybe<string>): Happened => ({type: 'dropped', on, carried});

const ended: Happened = {type: 'ended'};

const slid = (on: string): Happened => ({type: 'slid', on});

const untouched: ThreeItems = {order: letters, sent: eventsSent.none, slideStarts: {}, slidesThisDragStarted: []};

const moved = (order: readonly string[], lifted: string, onto: string): readonly string[] => {
  const without = order.filter(letter => letter !== lifted);
  return [...without.slice(0, order.indexOf(onto)), lifted, ...without.slice(order.indexOf(onto))];
};

const orderAfter = ({order, sent}: ThreeItems, onto: string, carried: Maybe<string>): readonly string[] =>
  carried.map(name => eventsSent.anItemIsHeld(sent) && order.includes(name) ? moved(order, name, onto) : order)
    .orElse(order);

const orderAtTheEnd = ({order, orderAtStart, sent}: ThreeItems): readonly string[] =>
  maybe(sent.droppedOn).map(() => order).orElse(maybe(orderAtStart).orElse(order));

const slidesAtTheEnd = ({slideStarts: starts, slidesThisDragStarted, sent}: ThreeItems): SlideStarts =>
  maybe(sent.droppedOn).map(() => starts).orElse(slideStarts.stopped(starts, slidesThisDragStarted));

const drawnWhereItIs = (order: readonly string[], neighbor: string, {drawnAt}: PointerOverNeighbor): boolean =>
  order.indexOf(neighbor) === drawnAt;

const comesFirst = (order: readonly string[], neighbor: string, held: string): boolean =>
  order.indexOf(neighbor) < order.indexOf(held);

const heldTradingWith = (
  {order, sent, slideStarts: starts}: ThreeItems, neighbor: string, pointerOverNeighbor?: PointerOverNeighbor
): Maybe<string> =>
  maybe(pointerOverNeighbor).mBind(where => eventsSent.itemHeld(sent)
    .mBind(held => held !== neighbor
    && drawnWhereItIs(order, neighbor, where)
    && not(slideStarts.slidingInTheWay(starts, order, held, neighbor))
    && crossing.pastAQuarter(comesFirst(order, neighbor, held), where)
      ? some(held)
      : nothing()));

const slidesAfterTrading = (items: ThreeItems, neighbor: string, held: string, slides: boolean): SlideStarts =>
  slides
    ? slideStarts.begun(items.slideStarts,
      slideStarts.afterCrossing(neighbor, comesFirst(items.order, neighbor, held)))
    : items.slideStarts;

const overNeighbor = (items: ThreeItems, neighbor: string, learned: PointerAndRead, slides: boolean): ThreeItems => {
  const trader = heldTradingWith(items, neighbor, learned.pointerOverNeighbor);
  return {
    order: trader.map(held => moved(items.order, held, neighbor)).orElse(items.order),
    orderAtStart: items.orderAtStart,
    readDuringTheDrag: learned.readDuringTheDrag,
    sent: eventsSent.overOn(items.sent, neighbor),
    slideStarts: trader.map(held => slidesAfterTrading(items, neighbor, held, slides)).orElse(items.slideStarts),
    slidesThisDragStarted:
      trader.map(() => [...items.slidesThisDragStarted, neighbor]).orElse(items.slidesThisDragStarted)
  };
};

const next = (items: ThreeItems, happened: Happened, slides: boolean): ThreeItems => unions.caseOf(happened, 'type', {
  started: ({on}): ThreeItems => ({
    order: items.order,
    orderAtStart: items.order,
    sent: eventsSent.startedOn(on),
    slideStarts: items.slideStarts,
    slidesThisDragStarted: []
  }),
  pictureTaken: (): ThreeItems => ({...items, sent: eventsSent.pictureTaken(items.sent)}),
  over: ({on, learned}): ThreeItems => overNeighbor(items, on, learned, slides),
  leftTheList: (): ThreeItems => ({...items, sent: eventsSent.leftTheList(items.sent)}),
  dropped: ({on, carried}): ThreeItems =>
    ({...items, order: orderAfter(items, on, carried), sent: eventsSent.droppedOn(items.sent, on)}),
  ended: (): ThreeItems => ({
    order: orderAtTheEnd(items),
    readDuringTheDrag: items.readDuringTheDrag,
    sent: eventsSent.ended(items.sent),
    slideStarts: slidesAtTheEnd(items),
    slidesThisDragStarted: []
  }),
  slid: ({on}): ThreeItems => ({...items, slideStarts: slideStarts.ended(items.slideStarts, on)})
});

export const threeItems = {
  letters, markup, markupOpenedBy, untouched, next, started, pictureTaken, over, leftTheList, dropped, ended, slid
};
