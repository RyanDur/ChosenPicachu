import {HTTPError, errorsByStatus} from '@transport';
import {Candle, Period, periods} from '../candles';
import {coinbaseHistory, HistoryRow} from '../coinbaseHistory';
import type {FeedTrouble} from '../exchange';
import {MarketAction, marketActions} from '../marketActions';

export type FetchResult<T> =
  | {readonly type: 'succeeded'; readonly value: T}
  | {readonly type: 'failed'; readonly error: HTTPError};

const succeeded = <T>(value: T): FetchResult<T> => ({type: 'succeeded', value});
const failed = (error: HTTPError): FetchResult<never> => ({type: 'failed', error});

const bind = async <A, B>(
  fetched: Promise<FetchResult<A>>,
  check: (value: A) => FetchResult<B> | Promise<FetchResult<B>>
): Promise<FetchResult<B>> => {
  const result = await fetched;
  return result.type === 'succeeded' ? check(result.value) : result;
};

const requested = (uri: string, signal: AbortSignal): Promise<FetchResult<Response>> =>
  fetch(uri, {mode: 'cors', signal}).then(succeeded, () => failed(HTTPError.NETWORK_ERROR));

const answered = (response: Response): FetchResult<Response> =>
  response.status === 200 ? succeeded(response) : failed(errorsByStatus[response.status] ?? HTTPError.UNKNOWN);

const body = (response: Response): Promise<FetchResult<unknown>> =>
  response.json().then(succeeded, () => failed(HTTPError.JSON_BODY_ERROR));

const rows = (json: unknown): FetchResult<readonly HistoryRow[]> => {
  const found = coinbaseHistory.rowsDecoder.decode(json);
  return found === null ? failed(HTTPError.CANNOT_DECODE) : succeeded(found);
};

const periodCandles = (
  base: string,
  product: string,
  query: string,
  signal: AbortSignal
): Promise<FetchResult<readonly Candle[]>> =>
  bind(bind(bind(bind(
    requested(`${base}/products/${product}/candles?${query}`, signal),
    answered), body), rows),
  found => succeeded(coinbaseHistory.toCandles(found)));

type Dispatch = (action: MarketAction) => void;
type Trouble = (trouble: FeedTrouble) => void;

type History = {base: string; product: string; now: () => number};

const candlesFor = (
  {base, product, now}: History, period: Period, dispatch: Dispatch, onTrouble: Trouble
): () => void => {
  const stopper = new AbortController();
  void periodCandles(base, product, coinbaseHistory.periodQuery(period, now()), stopper.signal).then(fetched => {
    if (stopper.signal.aborted) {
      return;
    }
    if (fetched.type === 'succeeded') {
      dispatch(marketActions.candlesArrived({period, candles: fetched.value}));
    } else {
      dispatch(marketActions.candlesRefused({period}));
      onTrouble({type: 'candlesRefused', cause: fetched.error});
    }
  });
  return () => stopper.abort();
};

const mergeLive = (seed: readonly Candle[], streamed: readonly Candle[], period: Period): readonly Candle[] => {
  const first = streamed[0];
  const cut = first === undefined ? Number.POSITIVE_INFINITY : first.openedAt;
  return periods.lastOf(period, [...seed.filter(candle => candle.openedAt < cut), ...streamed]);
};

export const plainHistory = {
  succeeded, failed, bind, answered, body, rows, periodCandles, candlesFor, mergeLive
};
