import {Maybe} from '@ryandur/sand';
import {cells, counts, money, tradeTotals} from '@pages/Demos/Market';
import type {Trade} from '@pages/Demos/Market';

const steps = {
  socket: '1 · the socket',
  action: '2 · an action',
  store: '3 · the store',
  read: '4 · a read',
  table: '5 · the table'
} as const;

export type DeliveryOnThePath = {
  readonly tradeCount: number;
  readonly newest: Pick<Trade, 'takerSide' | 'size'>;
};

const tradeSaid = ({takerSide, size}: DeliveryOnThePath['newest']): string => `a ${takerSide} of ${money.bitcoin(size)}`;

const socket = 'a message passes its checks';

const action = (lastDelivery: Maybe<DeliveryOnThePath>): string => lastDelivery
  .map(({tradeCount, newest}) => tradeCount === 1
    ? `tradesArrived: ${tradeSaid(newest)}`
    : `tradesArrived: ${counts.grouped(tradeCount)} trades, the newest ${tradeSaid(newest)}`)
  .orElse('waiting for the first trade');

const store = (tradesInTheHour: number): string =>
  `${counts.grouped(tradesInTheHour)} ${tradesInTheHour === 1 ? 'trade' : 'trades'} in the last hour`;

const read = `${tradeTotals.lookbacks.length} rows worked out from them`;

const table = (cellsWritten: number): string =>
  `${cellsWritten} of ${cells.inTheTable} cells written`;

export const tradePathSaid = {steps, socket, action, store, read, table};
