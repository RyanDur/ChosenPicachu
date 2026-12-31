import * as schema from 'schemawax';
import {is, maybe, not, Result} from '@ryandur/sand';
import {decoded, http, HTTPError} from '@transport';
import {Candle, Period, periods} from './candles';

const CandleFields =
  schema.tuple(schema.number, schema.number, schema.number, schema.number, schema.number, schema.number);

const HistoryRowDecoder = schema.array(schema.unknown).andThen(row => {
  if (row.length !== 6) {
    throw new schema.DecoderError(`A history row is six numbers, not ${row.length}`);
  }
  return CandleFields.forceDecode(row);
});

export type HistoryRow = schema.Output<typeof HistoryRowDecoder>;

const HistoryRowsDecoder = schema.array(schema.unknown).andThen(rows => {
  const readable = rows.flatMap(row => maybe(HistoryRowDecoder.decode(row)).map(built => [built]).orElse([]));
  if (is(rows.length) && not(readable.length)) {
    throw new schema.DecoderError('No row of this history is six numbers');
  }
  return readable;
});

const toCandle = ([openedAt, low, high, open, close, volume]: HistoryRow): Candle =>
  ({openedAt: openedAt * 1000, low, high, open, close, volume});

const toCandles = (rows: readonly HistoryRow[]): readonly Candle[] => rows.map(toCandle).reverse();

const periodQuery = (period: Period, nowMilliseconds: number): string => {
  const start = new Date(nowMilliseconds - periods.lengthMilliseconds[period]);
  return `granularity=${periods.bucketSeconds[period]}` +
    `&start=${encodeURIComponent(start.toISOString())}` +
    `&end=${encodeURIComponent(new Date(nowMilliseconds).toISOString())}`;
};

const periodCandles = (
  base: string,
  product: string,
  query: string
): Result.Async<readonly Candle[], HTTPError> =>
  http.get(`${base}/products/${product}/candles?${query}`)
    .mBind(decoded.by(HistoryRowsDecoder))
    .map(toCandles);

type CoinbaseHistory = {
  rowsDecoder: typeof HistoryRowsDecoder;
  toCandles: (rows: readonly HistoryRow[]) => readonly Candle[];
  periodQuery: (period: Period, nowMilliseconds: number) => string;
  periodCandles: (base: string, product: string, query: string) => Result.Async<readonly Candle[], HTTPError>;
};

export const coinbaseHistory: CoinbaseHistory = {
  rowsDecoder: HistoryRowsDecoder, toCandles, periodQuery, periodCandles
};
