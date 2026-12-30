import {maybe} from '@ryandur/sand';
import {Trade} from '@components/market';
import {Candle} from '@components/market/candles';
import {sideLook} from '../sideLook';

type Prices = {first: number; last: number};

type PriceHeadline = {
  readonly sideClass: string;
  readonly quoted: <Quote>(quote: (prices: Prices) => Quote) => Quote | null;
};

export const priceHeadline = {of: (candles: readonly Candle[], lastTrade?: Pick<Trade, 'price'>): PriceHeadline => {
  const [opening] = candles;
  const prices = maybe(opening).map(({close: first}) => ({
    first,
    last: maybe(lastTrade).map(({price}) => price).orElse(candles[candles.length - 1].close)
  }));
  return {
    sideClass: prices.map(({first, last}) => sideLook[last >= first ? 'rising' : 'falling']).orElse(''),
    quoted: quote => prices.map(quote).orNull()
  };
}};
