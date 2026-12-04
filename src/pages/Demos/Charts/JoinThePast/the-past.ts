import {Maybe, maybe} from '@ryandur/sand';
import {Candle, candles, coinbase, Period, periods} from '@pages/Demos/Market';
import {Past} from '../../ReaderSettings';
import {madeUpFeed} from '../OpenASocket';

export type Minute = {
  candle: Candle;
  kind: 'fetched' | 'live' | 'dropped';
};

type Joined = {
  minutes: readonly Minute[];
  fetchedCount: number;
  liveCount: number;
  meetAt: Maybe<number>;
};

const thePeriod = Period.hour;
const bucketMilliseconds = periods.bucketMilliseconds[thePeriod];
const shown = 7;
type Prices = Pick<Candle, 'open' | 'high' | 'low' | 'close'>;

const fetchedCandle = (minutesFromTheOpening: number, prices: Prices): Candle =>
  ({openedAt: madeUpFeed.opening + minutesFromTheOpening * bucketMilliseconds, ...prices, volume: 1});

const fetchedCandles: readonly Candle[] = [
  fetchedCandle(-4, {open: 98, high: 101, low: 97, close: 100}),
  fetchedCandle(-3, {open: 100, high: 102, low: 99, close: 99}),
  fetchedCandle(-2, {open: 99, high: 100, low: 96, close: 97}),
  fetchedCandle(-1, {open: 97, high: 101, low: 97, close: 100}),
  fetchedCandle(0, {open: 100, high: 104, low: 100, close: 103}),
  fetchedCandle(1, {open: 103, high: 105, low: 101, close: 102})
];

const liveCandlesFrom = (arrived: number): readonly Candle[] => candles.bucketTrades(
  Array.from({length: arrived}, (_, at) => madeUpFeed.messageAt(at))
    .flatMap(({text}) => coinbase.decodeTrade(text).map(trade => [trade]).orElse([])),
  bucketMilliseconds);

const seeds: Record<Past, readonly Candle[]> = {'fetched': fetchedCandles, 'not-fetched': []};

const joined = (seed: readonly Candle[], arrived: number): Joined => {
  const liveCandles = liveCandlesFrom(arrived);
  const meetAt = maybe(liveCandles[0]).map(({openedAt}) => openedAt);
  const kept = candles.mergeLive(seed, liveCandles, thePeriod).slice(-shown);
  const drawnAt = (openedAt: number): boolean => kept.some(candle => candle.openedAt === openedAt);
  const dropped = meetAt
    .map(firstLiveOpenedAt => seed.filter(({openedAt}) => openedAt >= firstLiveOpenedAt && drawnAt(openedAt)))
    .orElse([]);
  const minuteOf = (candle: Candle): Minute => ({candle, kind: seed.includes(candle) ? 'fetched' : 'live'});
  return {
    minutes: [...kept.map(minuteOf), ...dropped.map((candle): Minute => ({candle, kind: 'dropped'}))],
    fetchedCount: kept.filter(candle => seed.includes(candle)).length,
    liveCount: kept.filter(candle => liveCandles.includes(candle)).length,
    meetAt
  };
};

const clockTime = (openedAt: number): string =>
  new Date(openedAt).toLocaleTimeString('en-US', {hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'UTC'});

export const thePast = {seeds, shown, joined, clockTime};
