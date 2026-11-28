import {RaisedCard} from '../ReaderSettings';

export type Card = Exclude<RaisedCard, 'none'>;
export type LineOrder = readonly Card[];
export type Way = 'up' | 'down';

const inCode: LineOrder = ['first', 'second', 'third'];

const namesEveryCardOnce = (named: string[]): named is Card[] =>
  named.length === inCode.length && inCode.every(card => named.includes(card));

const offsetOf: Record<Way, number> = {up: -1, down: 1};

type PileLines = {
  inCode: LineOrder;
  of: (written?: string) => LineOrder;
  written: (order: LineOrder) => string;
  moved: (order: LineOrder, card: Card, way: Way) => LineOrder;
};

export const pileLines: PileLines = {
  inCode,
  of: (written = '') => {
    const named = written.split(',');
    return namesEveryCardOnce(named) ? named : inCode;
  },
  written: order => order.join(','),
  moved: (order, card, way) => {
    const from = order.indexOf(card);
    const to = from + offsetOf[way];
    if (to < 0 || to >= order.length) return order;
    return order.map((placed, at) => at === from ? order[to] : at === to ? card : placed);
  }
};
