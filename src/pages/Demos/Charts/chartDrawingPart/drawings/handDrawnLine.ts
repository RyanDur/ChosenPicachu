import {sparkline} from '../../sparkline';
import {sideLook} from '../../sideLook';
import {printedNumber} from './printedNumber';
import {madeUpBuckets} from './madeUpBuckets';

const closes: readonly number[] = madeUpBuckets.map(bucket => bucket.close);

const width = 240;
const height = 60;
const fewest = 4;
const most = closes.length;
const bucketsOfHeadroom = 2;

export type PrintedPoint = {
  x: string;
  y: string;
};

export type LineDrawing = {
  prices: readonly number[];
  points: readonly PrintedPoint[];
  first: PrintedPoint;
  newest: PrintedPoint;
  newestPrice: number;
  highest: number;
  lowest: number;
  side: typeof sideLook.rising | typeof sideLook.falling;
};

const ofCloses = (prices: readonly number[]): LineDrawing => {
  const points = sparkline.points(prices.map((price, at) => ({at, price})), width, height, bucketsOfHeadroom)
    .map(({x, y}) => ({x: printedNumber.tenths(x), y: printedNumber.tenths(y)}));
  const newestPrice = prices[prices.length - 1];
  return {
    prices,
    points,
    first: points[0],
    newest: points[points.length - 1],
    newestPrice,
    highest: Math.max(...prices),
    lowest: Math.min(...prices),
    side: newestPrice >= prices[0] ? sideLook.rising : sideLook.falling
  };
};

const ofBuckets = (buckets: number): LineDrawing => ofCloses(closes.slice(0, buckets));

const pointsText = (points: readonly PrintedPoint[]): string => points.map(({x, y}) => `${x},${y}`).join(' ');

export const handDrawnLine = {width, height, fewest, most, ofCloses, ofBuckets, pointsText};
