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
  held: marketReads.tradesInTheHour(state),
  cellsChanged: marketReads.cellsWritten(state),
  ...marketReads.lastDelivery(state).map(delivery => ({delivered: deliveredFrom(delivery)})).orElse({})
});

const sameDelivery = (delivered?: DeliveryFacts, otherDelivered?: DeliveryFacts): boolean =>
  delivered?.tradeCount === otherDelivered?.tradeCount
  && delivered?.newest.takerSide === otherDelivered?.newest.takerSide
  && delivered?.newest.size === otherDelivered?.newest.size;

const alike = (trades: TradesFacts, otherTrades: TradesFacts): boolean =>
  trades.held === otherTrades.held && trades.cellsChanged === otherTrades.cellsChanged
  && sameDelivery(trades.delivered, otherTrades.delivered);

const heldSaid = (held: number): string => `${counts.grouped(held)} ${held === 1 ? 'trade' : 'trades'} held.`;

const writeSaid = (cellsChanged: number): string =>
  ` The last write changed ${cellsChanged} of ${cells.inTheTable} cells.`;

const said = ({held, cellsChanged}: TradesFacts): string => {
  if (held === 0) return 'No trades held in the last hour.';
  return cellsChanged === 0 ? heldSaid(held) : heldSaid(held) + writeSaid(cellsChanged);
};

export const tradesFacts = {noneYet, of, alike, said};
