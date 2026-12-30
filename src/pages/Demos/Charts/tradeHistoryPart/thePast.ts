import {Maybe, maybe} from '@ryandur/sand';
import {unions} from '@components/unions';
import {coinbaseHistory} from '@components/market';
import {historyWithTypeScriptAlone} from '@components/market/plainTypeScript';
import {Candle, candles, Period, periods} from '@components/market/candles';
import {Past, RequestWritten} from '../../readerSettings';
import {madeUpFeed} from '../tradeSocketPart';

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

const historyRow = (minutesFromTheOpening: number, {open, high, low, close}: Prices): readonly number[] =>
  [(madeUpFeed.opening + minutesFromTheOpening * bucketMilliseconds) / 1000, low, high, open, close, 1];

const madeUpHistory: unknown = [
  historyRow(1, {open: 103, high: 105, low: 101, close: 102}),
  historyRow(0, {open: 100, high: 104, low: 100, close: 103}),
  historyRow(-1, {open: 97, high: 101, low: 97, close: 100}),
  historyRow(-2, {open: 99, high: 100, low: 96, close: 97}),
  historyRow(-3, {open: 100, high: 102, low: 99, close: 99}),
  historyRow(-4, {open: 98, high: 101, low: 97, close: 100})
];

const readWith: Record<RequestWritten, (body: unknown) => readonly Candle[]> = {
  'async-result': body =>
    maybe(coinbaseHistory.rowsDecoder.decode(body)).map(coinbaseHistory.toCandles).orElse([]),
  'typescript-alone': body => unions.caseOf(historyWithTypeScriptAlone.rows(body), {
    succeeded: ({value}): readonly Candle[] => coinbaseHistory.toCandles(value),
    failed: (): readonly Candle[] => []
  })
};

const liveCandlesFrom = (arrived: number): readonly Candle[] =>
  candles.bucketTrades(madeUpFeed.tradesAmong(arrived), bucketMilliseconds);

const seedsWrittenWith = (requestWritten: RequestWritten): Record<Past, readonly Candle[]> =>
  ({'fetched': readWith[requestWritten](madeUpHistory), 'not-fetched': []});

const seeds: Record<RequestWritten, Record<Past, readonly Candle[]>> = {
  'async-result': seedsWrittenWith('async-result'),
  'typescript-alone': seedsWrittenWith('typescript-alone')
};

const joinWith: Record<RequestWritten, typeof candles.mergeLive> = {
  'async-result': candles.mergeLive,
  'typescript-alone': historyWithTypeScriptAlone.mergeLive
};

const joined = (past: Past, requestWritten: RequestWritten, arrived: number): Joined => {
  const seed = seeds[requestWritten][past];
  const liveCandles = liveCandlesFrom(arrived);
  const meetAt = maybe(liveCandles[0]).map(({openedAt}) => openedAt);
  const kept = joinWith[requestWritten](seed, liveCandles, thePeriod).slice(-shown);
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
