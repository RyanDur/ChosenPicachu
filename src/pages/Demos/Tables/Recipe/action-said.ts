import {maybe} from '@ryandur/sand';
import type {Delivery, Trade} from '@pages/Demos/Market';

const tradeSaid = ({takerSide, size}: Trade): string => `a ${takerSide} of ${size} BTC`;

const of = ({trades, newest}: Delivery): string => maybe(newest)
  .map(trade => trades === 1
    ? `tradesArrived: ${tradeSaid(trade)}`
    : `tradesArrived: ${trades} trades, the newest ${tradeSaid(trade)}`)
  .orElse('waiting for the first trade');

export const actionSaid = {of};
