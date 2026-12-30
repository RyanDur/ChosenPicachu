import {RaisedCard} from '../../readerSettings';

export type Card = Exclude<RaisedCard, 'none'>;
export type CardLines = readonly Card[];
export type Way = 'up' | 'down';

const inCode: CardLines = ['first', 'second', 'third'];

const namesEveryCardOnce = (named: string[]): named is Card[] =>
  named.length === inCode.length && inCode.every(card => named.includes(card));

const offsetOf: Record<Way, number> = {up: -1, down: 1};

type PileOrder = {
  inCode: CardLines;
  of: (written?: string) => CardLines;
  written: (cardLines: CardLines) => string;
  moved: (cardLines: CardLines, card: Card, way: Way) => CardLines;
};

export const pileOrder: PileOrder = {
  inCode,
  of: (written = '') => {
    const named = written.split(',');
    return namesEveryCardOnce(named) ? named : inCode;
  },
  written: cardLines => cardLines.join(','),
  moved: (cardLines, card, way) => {
    const from = cardLines.indexOf(card);
    const to = from + offsetOf[way];
    if (to < 0 || to >= cardLines.length) return cardLines;
    return cardLines.map((placed, at) => at === from ? cardLines[to] : at === to ? card : placed);
  }
};
