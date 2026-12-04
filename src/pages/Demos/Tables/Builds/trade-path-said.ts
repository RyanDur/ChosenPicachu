import {Maybe} from '@ryandur/sand';
import {money} from '@pages/Demos/Market';
import type {Delivery, Trade} from '@pages/Demos/Market';

const tradeSaid = ({takerSide, size}: Trade): string => `a ${takerSide} of ${money.bitcoin(size)}`;

const action = (lastDelivery: Maybe<Delivery>): string => lastDelivery
  .map(({tradeCount, newest}) => tradeCount === 1
    ? `tradesArrived: ${tradeSaid(newest)}`
    : `tradesArrived: ${tradeCount} trades, the newest ${tradeSaid(newest)}`)
  .orElse('waiting for the first trade');

const store = (tradesInTheHour: number): string =>
  `${tradesInTheHour} ${tradesInTheHour === 1 ? 'trade' : 'trades'} in the last hour`;

const table = (cellsWritten: number): string => `${cellsWritten} of 30 cells written`;

export const tradePathSaid = {action, store, table};
