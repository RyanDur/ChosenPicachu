import {maybe} from '@ryandur/sand';
import {counts, Delivery, MarketState, marketReads, type Trade} from '@components/market';
import {cells} from '@components/market/lookbacks';

export type DeliveryFacts = {
  readonly tradeCount: number;
  readonly newest: Pick<Trade, 'takerSide' | 'size'>;
};

export type TradesFacts = {
  readonly held: number;
  readonly cellsChanged: number;
  readonly delivered?: DeliveryFacts;
};

const noneYet: TradesFacts = {held: 0, cellsChanged: 0};

const deliveredFrom = ({tradeCount, newest: {takerSide, size}}: Delivery): DeliveryFacts =>
  ({tradeCount, newest: {takerSide, size}});

const of = (state: MarketState): TradesFacts => ({
  held: marketReads.hourTradeCount(state),
  cellsChanged: marketReads.cellsWritten(state),
  ...marketReads.lastDelivery(state).map(delivery => ({delivered: deliveredFrom(delivery)})).orElse({})
});

const sameDelivery = (delivery: DeliveryFacts, otherDelivery: DeliveryFacts): boolean =>
  delivery.tradeCount === otherDelivery.tradeCount
  && delivery.newest.takerSide === otherDelivery.newest.takerSide
  && delivery.newest.size === otherDelivery.newest.size;

const deliveredAlike = ({delivered}: TradesFacts, {delivered: otherDelivered}: TradesFacts): boolean =>
  maybe(delivered).and(maybe(otherDelivered)).either(
    ([delivery, otherDelivery]) => sameDelivery(delivery, otherDelivery),
    () => delivered === otherDelivered
  );

const alike = (trades: TradesFacts, otherTrades: TradesFacts): boolean =>
  trades.held === otherTrades.held && trades.cellsChanged === otherTrades.cellsChanged
  && deliveredAlike(trades, otherTrades);

const heldSaid = (held: number): string => `${counts.grouped(held)} ${held === 1 ? 'trade' : 'trades'} held.`;

const writeSaid = (cellsChanged: number): string => ` The last write changed ${cellsChanged} of ${cells.count} cells.`;

const said = ({held, cellsChanged}: TradesFacts): string => {
  if (held === 0) return 'No trades held in the last hour.';
  return cellsChanged === 0 ? heldSaid(held) : heldSaid(held) + writeSaid(cellsChanged);
};

export const tradesFacts = {noneYet, of, alike, said};
