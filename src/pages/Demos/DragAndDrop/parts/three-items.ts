import {maybe} from '@ryandur/sand';
import {Line, lines} from '@pages/Demos/Recipe';
import {EventsSent, eventsSent} from './events-sent';

export type ThreeItems = {readonly order: readonly string[]; readonly sent: EventsSent};

export type ListRules = {readonly moves?: boolean; readonly makesRoom?: boolean};

type Hover = {readonly pointer: number; readonly left: number; readonly width: number};

export type Happened =
  | {readonly type: 'started'; readonly on: string}
  | {readonly type: 'over'; readonly on: string; readonly hover?: Hover}
  | {readonly type: 'left'}
  | {readonly type: 'dropped'; readonly on: string; readonly carried: string}
  | {readonly type: 'ended'};

const letters: readonly string[] = ['A', 'B', 'C'];

const markup: Line[] = [
  lines.plain('<ol>'),
  ...letters.map(letter => lines.plain(`  <li draggable="true">${letter}</li>`)),
  lines.plain('</ol>')
];

const started = (on: string): Happened => ({type: 'started', on});

const over = (on: string, hover?: Hover): Happened => ({type: 'over', on, hover});

const left: Happened = {type: 'left'};

const dropped = (on: string, carried: string): Happened => ({type: 'dropped', on, carried});

const ended: Happened = {type: 'ended'};

const untouched: ThreeItems = {order: letters, sent: eventsSent.none};

const moved = (order: readonly string[], lifted: string, onto: string): readonly string[] => {
  const without = order.filter(letter => letter !== lifted);
  return [...without.slice(0, order.indexOf(onto)), lifted, ...without.slice(order.indexOf(onto))];
};

const orderAfter = (moves: boolean, {order, sent}: ThreeItems, carried: string, onto: string): readonly string[] =>
  moves && eventsSent.anItemIsHeld(sent) && order.includes(carried) ? moved(order, carried, onto) : order;

const pastAQuarter = (homeward: boolean, {pointer, left, width}: Hover): boolean => homeward
  ? pointer < left + width - width / 4
  : pointer > left + width / 4;

const orderUnder = ({order, sent}: ThreeItems, neighbor: string, hover?: Hover): readonly string[] =>
  maybe(hover).mBind(where => eventsSent.itemHeld(sent)
    .map(held => pastAQuarter(order.indexOf(neighbor) < order.indexOf(held), where)
      ? moved(order, held, neighbor)
      : order))
    .orElse(order);

const next = ({moves = false, makesRoom = false}: ListRules) => (items: ThreeItems, happened: Happened): ThreeItems => {
  const {sent} = items;
  switch (happened.type) {
    case 'started':
      return {...items, sent: eventsSent.startedOn(happened.on)};
    case 'over':
      return {
        order: makesRoom ? orderUnder(items, happened.on, happened.hover) : items.order,
        sent: eventsSent.overOn(sent, happened.on)
      };
    case 'left':
      return {...items, sent: eventsSent.left(sent)};
    case 'dropped':
      return {
        order: orderAfter(moves, items, happened.carried, happened.on),
        sent: eventsSent.droppedOn(sent, happened.on)
      };
    case 'ended':
      return {...items, sent: eventsSent.ended(sent)};
  }
};

export const threeItems = {letters, markup, untouched, next, started, over, left, dropped, ended};
