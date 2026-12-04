import {Maybe, maybe} from '@ryandur/sand';
import {Line, lines} from '@pages/Demos/Recipe';
import {EventsSent, eventsSent} from './events-sent';

export type ThreeItems = {
  readonly order: readonly string[];
  readonly sent: EventsSent;
  readonly readDuringTheDrag?: string;
};

type PointerOverNeighbor = {
  readonly pointerX: number;
  readonly left: number;
  readonly width: number;
  readonly drawnAt: number;
};

type PointerAndRead = {readonly pointerOverNeighbor?: PointerOverNeighbor; readonly readDuringTheDrag?: string};

export type Happened =
  | {readonly type: 'started'; readonly on: string}
  | {readonly type: 'over'; readonly on: string; readonly learned: PointerAndRead}
  | {readonly type: 'left'}
  | {readonly type: 'dropped'; readonly on: string; readonly carried: Maybe<string>}
  | {readonly type: 'ended'}
  | {readonly type: 'switched'};

const letters: readonly string[] = ['A', 'B', 'C'];

const markupOpenedBy = (opening: string): Line[] => [
  lines.plain(opening),
  ...letters.map(letter => lines.plain(`  <li draggable="true">${letter}</li>`)),
  lines.plain('</ol>')
];

const markup: Line[] = markupOpenedBy('<ol>');

const started = (on: string): Happened => ({type: 'started', on});

const over = (on: string, learned: PointerAndRead = {}): Happened => ({type: 'over', on, learned});

const left: Happened = {type: 'left'};

const dropped = (on: string, carried: Maybe<string>): Happened => ({type: 'dropped', on, carried});

const ended: Happened = {type: 'ended'};

const switched: Happened = {type: 'switched'};

const untouched: ThreeItems = {order: letters, sent: eventsSent.none};

const moved = (order: readonly string[], lifted: string, onto: string): readonly string[] => {
  const without = order.filter(letter => letter !== lifted);
  return [...without.slice(0, order.indexOf(onto)), lifted, ...without.slice(order.indexOf(onto))];
};

const orderAfter = ({order, sent}: ThreeItems, onto: string, carried: Maybe<string>): readonly string[] =>
  carried.map(name => eventsSent.anItemIsHeld(sent) && order.includes(name) ? moved(order, name, onto) : order)
    .orElse(order);

const pastAQuarter = (neighborComesFirst: boolean, {pointerX, left, width}: PointerOverNeighbor): boolean =>
  neighborComesFirst
    ? pointerX < left + width - width / 4
    : pointerX > left + width / 4;

const drawnWhereItIs = (order: readonly string[], neighbor: string, {drawnAt}: PointerOverNeighbor): boolean =>
  order.indexOf(neighbor) === drawnAt;

const orderUnder = (
  {order, sent}: ThreeItems, neighbor: string, pointerOverNeighbor?: PointerOverNeighbor
): readonly string[] =>
  maybe(pointerOverNeighbor).mBind(where => eventsSent.itemHeld(sent)
    .map(held => drawnWhereItIs(order, neighbor, where)
    && pastAQuarter(order.indexOf(neighbor) < order.indexOf(held), where)
      ? moved(order, held, neighbor)
      : order))
    .orElse(order);

const next = (items: ThreeItems, happened: Happened): ThreeItems => {
  const {sent} = items;
  switch (happened.type) {
    case 'started':
      return {order: items.order, sent: eventsSent.startedOn(happened.on)};
    case 'over':
      return {
        order: orderUnder(items, happened.on, happened.learned.pointerOverNeighbor),
        readDuringTheDrag: happened.learned.readDuringTheDrag,
        sent: eventsSent.overOn(sent, happened.on)
      };
    case 'left':
      return {...items, sent: eventsSent.left(sent)};
    case 'dropped':
      return {
        ...items,
        order: orderAfter(items, happened.on, happened.carried),
        sent: eventsSent.droppedOn(sent, happened.on)
      };
    case 'ended':
      return {...items, sent: eventsSent.ended(sent)};
    case 'switched':
      return untouched;
  }
};

export const threeItems = {
  letters, markup, markupOpenedBy, untouched, next, started, over, left, dropped, ended, switched
};
