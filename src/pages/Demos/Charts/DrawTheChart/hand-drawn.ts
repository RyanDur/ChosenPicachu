import {sparkline} from '../sparkline';
import {sideOf} from '../sides';
import {printed} from './printed';

const closes: readonly number[] = [103, 101, 106, 104, 98, 102, 109];

const width = 240;
const height = 60;
const fewest = 4;
const most = closes.length;
const bucketsOfHeadroom = 2;

export type PrintedPoint = {
  x: string;
  y: string;
};

export type Drawing = {
  prices: readonly number[];
  points: readonly PrintedPoint[];
  first: PrintedPoint;
  newest: PrintedPoint;
  firstPrice: number;
  newestPrice: number;
  highest: number;
  lowest: number;
  rising: boolean;
  side: typeof sideOf.rising | typeof sideOf.falling;
};

const drawn = (buckets: number): Drawing => {
  const prices = closes.slice(0, buckets);
  const points = sparkline.points(prices.map((price, at) => ({at, price})), width, height, bucketsOfHeadroom)
    .map(({x, y}) => ({x: printed.tenths(x), y: printed.tenths(y)}));
  const firstPrice = prices[0];
  const newestPrice = prices[prices.length - 1];
  const rising = newestPrice >= firstPrice;
  return {
    prices,
    points,
    first: points[0],
    newest: points[points.length - 1],
    firstPrice,
    newestPrice,
    highest: Math.max(...prices),
    lowest: Math.min(...prices),
    rising,
    side: rising ? sideOf.rising : sideOf.falling
  };
};

export const handDrawn = {width, height, fewest, most, drawn};
