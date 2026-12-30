import {empty, maybe} from '@ryandur/sand';
import {Trade} from '@components/market';
import {candles} from '@components/market/candles';
import {bucketPlaces} from '../bucketPlaces';
import {Place} from '../shapes';
import {tally} from '../tally';

export type PressureBucket = {
  openedAt: number;
  bought: number;
  sold: number;
};

export type PressureShape = {
  x: number;
  width: number;
  boughtTop: number;
  boughtHeight: number;
  soldTop: number;
  soldHeight: number;
};

const fold = (pressure: PressureBucket, trade: Trade): PressureBucket => ({...pressure, ...tally.add(pressure, trade)});

const openedBy = (trade: Trade, bucketMilliseconds: number): PressureBucket =>
  fold({openedAt: candles.bucketOpening(trade.tradedAt, bucketMilliseconds), bought: 0, sold: 0}, trade);

const buckets = (trades: readonly Trade[], bucketMilliseconds: number): readonly PressureBucket[] =>
  trades.reduce<readonly PressureBucket[]>((pressures, trade) =>
    maybe(pressures.slice(-1)
      .find(({openedAt}) => openedAt === candles.bucketOpening(trade.tradedAt, bucketMilliseconds)))
      .map(current => [...pressures.slice(0, -1), fold(current, trade)])
      .orElse([...pressures, openedBy(trade, bucketMilliseconds)]), []);

const heaviestSide = (pressures: readonly PressureBucket[]): number =>
  Math.max(0, ...pressures.flatMap(pressure => [pressure.bought, pressure.sold]));

const drawn = (
  pressures: readonly PressureBucket[],
  width: number,
  height: number,
  bucketMilliseconds: number
): readonly PressureShape[] => {
  if (empty(pressures)) {
    return [];
  }
  const peak = heaviestSide(pressures);
  const middle = height / 2;
  const scale = (size: number): number => peak === 0 ? 0 : (size / peak) * middle;
  const places = bucketPlaces.of(pressures.map(pressure => pressure.openedAt), width, bucketMilliseconds);
  return pressures.map((pressure, at) => {
    const boughtHeight = scale(pressure.bought);
    return {
      x: places[at].x,
      width: places[at].width,
      boughtTop: middle - boughtHeight,
      boughtHeight,
      soldTop: middle,
      soldHeight: scale(pressure.sold)
    };
  });
};

const boughtPlace = ({x, width, boughtTop, boughtHeight}: PressureShape): Place =>
  ({x, foot: boughtTop + boughtHeight, width, height: boughtHeight});

const soldPlace = ({x, width, soldTop, soldHeight}: PressureShape): Place =>
  ({x, foot: soldTop + soldHeight, width, height: soldHeight});

export const pressureShapes = {buckets, heaviestSide, drawn, boughtPlace, soldPlace};
