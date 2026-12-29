import {priceHeadline} from '@pages/Demos/Charts/PriceChart/priceHeadline';

const candle = (openedAt: number, close: number) =>
  ({openedAt, open: close, high: close, low: close, close, volume: 1});
const asQuoted = (prices: {first: number; last: number}) => prices;

describe('the price chart headline', () => {
  test('should quote nothing before the first candle', () => {
    expect(priceHeadline.of([]).quoted(asQuoted)).toBeNull();
  });

  test('should quote the last close against the first close when no trade has come', () => {
    expect(priceHeadline.of([candle(0, 100), candle(60_000, 90), candle(120_000, 110)]).quoted(asQuoted))
      .toEqual({first: 100, last: 110});
  });

  test('should quote the latest trade once one comes', () => {
    expect(priceHeadline.of([candle(0, 100), candle(60_000, 110)], {price: 95}).quoted(asQuoted))
      .toEqual({first: 100, last: 95});
  });
});
