import {coinbaseSide, TakerSide} from './coinbaseSide';

type FrameParts = {
  price: string;
  id: number;
  at?: number;
  size?: string;
  taken?: TakerSide;
};

const tradeWith = ({price, id, at = 1700000000000, size = '0.01', taken = 'sold'}: FrameParts): string => JSON.stringify({
  type: 'match',
  trade_id: id,
  maker_order_id: 'maker',
  taker_order_id: 'taker',
  side: coinbaseSide(taken),
  size,
  price,
  product_id: 'BTC-USD',
  sequence: id,
  time: new Date(at).toISOString()
});

export const feedFrames = {
  tradeWith,
  trade: (price: number, at = 1700000000000, size = '0.01', taken: TakerSide = 'sold'): string =>
    tradeWith({price: String(price), id: 900000 + price, at, size, taken}),
  ticker: (price: number): string => JSON.stringify({
    type: 'ticker',
    trade_id: 900000 + price,
    price: String(price),
    product_id: 'BTC-USD',
    time: new Date(1700000000000).toISOString()
  })
};
