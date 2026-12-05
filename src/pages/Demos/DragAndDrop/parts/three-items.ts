import {Maybe, maybe} from '@ryandur/sand';
import {Line, lines} from '@pages/Demos/Recipe';
import {EventsSent, eventsSent} from './events-sent';
import {crossing, PointerInBox} from '../crossing';

export type ThreeItems = {
  readonly order: readonly string[];
  readonly orderAtStart?: readonly string[];
  readonly sent: EventsSent;
  readonly pictureTaken: boolean;
  readonly readDuringTheDrag?: string;
};

type PointerOverNeighbor = PointerInBox & {readonly drawnAt: number};

type PointerAndRead = {readonly pointerOverNeighbor?: PointerOverNeighbor; readonly readDuringTheDrag?: string};

export type Happened =
  | {readonly type: 'started'; readonly on: string}
  | {readonly type: 'pictureTaken'}
  | {readonly type: 'over'; readonly on: string; readonly learned: PointerAndRead}
  | {readonly type: 'leftTheList'}
  | {readonly type: 'dropped'; readonly on: string; readonly carried: Maybe<string>}
  | {readonly type: 'ended'};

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

const untouched: ThreeItems = {order: letters, sent: eventsSent.none, pictureTaken: false};

const moved = (order: readonly string[], lifted: string, onto: string): readonly string[] => {
  const without = order.filter(letter => letter !== lifted);
  return [...without.slice(0, order.indexOf(onto)), lifted, ...without.slice(order.indexOf(onto))];
};

const orderAfter = ({order, sent}: ThreeItems, onto: string, carried: Maybe<string>): readonly string[] =>
  carried.map(name => eventsSent.anItemIsHeld(sent) && order.includes(name) ? moved(order, name, onto) : order)
    .orElse(order);

const orderAtTheEnd = ({order, orderAtStart, sent}: ThreeItems): readonly string[] =>
  maybe(sent.droppedOn).map(() => order).orElse(maybe(orderAtStart).orElse(order));

const drawnWhereItIs = (order: readonly string[], neighbor: string, {drawnAt}: PointerOverNeighbor): boolean =>
  order.indexOf(neighbor) === drawnAt;

const orderUnder = (
  {order, sent}: ThreeItems, neighbor: string, pointerOverNeighbor?: PointerOverNeighbor
): readonly string[] =>
  maybe(pointerOverNeighbor).mBind(where => eventsSent.itemHeld(sent)
    .map(held => drawnWhereItIs(order, neighbor, where)
    && crossing.pastAQuarter(order.indexOf(neighbor) < order.indexOf(held), where)
      ? moved(order, held, neighbor)
      : order))
    .orElse(order);

const next = (items: ThreeItems, happened: Happened): ThreeItems => {
  const {sent} = items;
  switch (happened.type) {
    case 'started':
      return {
        order: items.order, orderAtStart: items.order, sent: eventsSent.startedOn(happened.on), pictureTaken: false
      };
    case 'pictureTaken':
      return {...items, pictureTaken: eventsSent.anItemIsHeld(sent)};
    case 'over':
      return {
        order: orderUnder(items, happened.on, happened.learned.pointerOverNeighbor),
        orderAtStart: items.orderAtStart,
        readDuringTheDrag: happened.learned.readDuringTheDrag,
        sent: eventsSent.overOn(sent, happened.on),
        pictureTaken: items.pictureTaken
      };
    case 'leftTheList':
      return {...items, sent: eventsSent.leftTheList(sent)};
    case 'dropped':
      return {
        ...items,
        order: orderAfter(items, happened.on, happened.carried),
        sent: eventsSent.droppedOn(sent, happened.on)
      };
    case 'ended':
      return {
        order: orderAtTheEnd(items),
        readDuringTheDrag: items.readDuringTheDrag,
        sent: eventsSent.ended(sent),
        pictureTaken: false
      };
  }
};

export const threeItems = {
  letters, markup, markupOpenedBy, untouched, next, started, pictureTaken, over, leftTheList, dropped, ended
};
