import {maybe} from '@ryandur/sand';
import type {Delivery, Trade} from '@pages/Demos/Market';

const tradeSaid = ({takerSide, size}: Trade): string => `a ${takerSide} of ${size} BTC`;

const of = ({tradeCount, newest}: Delivery): string => maybe(newest)
  .map(trade => tradeCount === 1
    ? `tradesArrived: ${tradeSaid(trade)}`
    : `tradesArrived: ${tradeCount} trades, the newest ${tradeSaid(trade)}`)
  .orElse('waiting for the first trade');

export const actionSaid = {of};
