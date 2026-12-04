import {Line, lines} from '@pages/Demos/Recipe';
import {EventsSent, eventsSent} from './events-sent';

export type ThreeItems = {readonly order: readonly string[]; readonly sent: EventsSent};

export type Happened =
  | {readonly type: 'started'; readonly on: string}
  | {readonly type: 'over'; readonly on: string}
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

const over = (on: string): Happened => ({type: 'over', on});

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

const next = (moves: boolean) => (items: ThreeItems, happened: Happened): ThreeItems => {
  const {sent} = items;
  switch (happened.type) {
    case 'started':
      return {...items, sent: eventsSent.startedOn(happened.on)};
    case 'over':
      return {...items, sent: eventsSent.overOn(sent, happened.on)};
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
