import {cells, counts, Delivery, MarketState, marketReads, type Trade} from '../Market';

export type Delivered = {
  readonly tradeCount: number;
  readonly newest: Pick<Trade, 'takerSide' | 'size'>;
};

export type TradesHeld = {
  readonly held: number;
  readonly changed: number;
  readonly delivered?: Delivered;
};

const noneYet: TradesHeld = {held: 0, changed: 0};

const deliveredFrom = ({tradeCount, newest: {takerSide, size}}: Delivery): Delivered =>
  ({tradeCount, newest: {takerSide, size}});

const of = (state: MarketState): TradesHeld => ({
  held: marketReads.tradesInTheHour(state),
  changed: marketReads.cellsWritten(state),
  ...marketReads.lastDelivery(state).map(delivery => ({delivered: deliveredFrom(delivery)})).orElse({})
});

const sameDelivery = (delivered?: Delivered, otherDelivered?: Delivered): boolean =>
  delivered?.tradeCount === otherDelivered?.tradeCount
  && delivered?.newest.takerSide === otherDelivered?.newest.takerSide
  && delivered?.newest.size === otherDelivered?.newest.size;

const alike = (told: TradesHeld, otherTold: TradesHeld): boolean =>
  told.held === otherTold.held && told.changed === otherTold.changed
  && sameDelivery(told.delivered, otherTold.delivered);

const said = ({held, changed}: TradesHeld): string => held === 0
  ? 'No trades held in the last hour.'
  : `${counts.grouped(held)} ${held === 1 ? 'trade' : 'trades'} held. `
    + `The last write changed ${changed} of ${cells.inTheTable} cells.`;

export const tradesHeld = {noneYet, of, alike, said};
