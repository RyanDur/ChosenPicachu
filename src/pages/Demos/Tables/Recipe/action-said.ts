import {Maybe} from '@ryandur/sand';
import {money} from '@pages/Demos/Market';
import type {Delivery, Trade} from '@pages/Demos/Market';

const tradeSaid = ({takerSide, size}: Trade): string => `a ${takerSide} of ${money.bitcoin(size)}`;

const of = (lastDelivery: Maybe<Delivery>): string => lastDelivery
  .map(({tradeCount, newest}) => tradeCount === 1
    ? `tradesArrived: ${tradeSaid(newest)}`
    : `tradesArrived: ${tradeCount} trades, the newest ${tradeSaid(newest)}`)
  .orElse('waiting for the first trade');

export const actionSaid = {of};
