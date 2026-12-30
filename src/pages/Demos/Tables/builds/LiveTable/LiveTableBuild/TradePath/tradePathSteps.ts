import {maybe, Maybe} from '@ryandur/sand';
import {counts, money} from '@components/market';
import {cells, tradeTotals} from '@components/market/lookbacks';
import type {DeliveryReport, TradesReport} from '../../../../tradesReport';

const steps = {
  socket: '1 · the socket',
  action: '2 · an action',
  store: '3 · the store',
  read: '4 · a read',
  table: '5 · the table'
} as const;

const tradeSaid = ({takerSide, size}: DeliveryReport['newest']): string => `a ${takerSide} of ${money.bitcoin(size)}`;

const socket = 'a message passes its checks';

const action = (lastDelivery: Maybe<DeliveryReport>): string => lastDelivery
  .map(({tradeCount, newest}) => tradeCount === 1
    ? `tradesArrived: ${tradeSaid(newest)}`
    : `tradesArrived: ${counts.grouped(tradeCount)} trades, the newest ${tradeSaid(newest)}`)
  .orElse('waiting for the first trade');

const store = (tradesInTheHour: number): string =>
  `${counts.grouped(tradesInTheHour)} ${tradesInTheHour === 1 ? 'trade' : 'trades'} in the last hour`;

const read = `${tradeTotals.lookbacks.length} rows worked out from them`;

const table = (cellsWritten: number): string =>
  `${cellsWritten} of ${cells.inTheTable} cells written`;

type TradePathStep = {readonly name: string; readonly says: string};

const of = ({delivered, held, cellsChanged}: TradesReport): readonly TradePathStep[] => [
  {name: steps.socket, says: socket},
  {name: steps.action, says: action(maybe(delivered))},
  {name: steps.store, says: store(held)},
  {name: steps.read, says: read},
  {name: steps.table, says: table(cellsChanged)}
];

export const tradePathSteps = {action, store, of};
