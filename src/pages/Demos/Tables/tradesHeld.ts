import {cells, counts, Delivery, MarketState, marketReads} from '../Market';
import {DeliveryOnThePath} from './Builds';

export type TradesHeld = {
  readonly held: number;
  readonly changed: number;
  readonly delivered?: DeliveryOnThePath;
};

const noneYet: TradesHeld = {held: 0, changed: 0};

const onThePath = ({tradeCount, newest: {takerSide, size}}: Delivery): DeliveryOnThePath =>
  ({tradeCount, newest: {takerSide, size}});

const of = (state: MarketState): TradesHeld => ({
  held: marketReads.tradesInTheHour(state),
  changed: marketReads.cellsWritten(state),
  ...marketReads.lastDelivery(state).map(delivery => ({delivered: onThePath(delivery)})).orElse({})
});

const sameDelivery = (delivered?: DeliveryOnThePath, otherDelivered?: DeliveryOnThePath): boolean =>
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
