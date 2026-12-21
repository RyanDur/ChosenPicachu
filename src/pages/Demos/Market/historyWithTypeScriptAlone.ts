import {HTTPError, refusals} from '@transport';
import {Candle} from './candles';
import {coinbaseHistory, HistoryRow} from './coinbase-history';
import type {FeedTrouble} from './exchange';
import {MarketAction, marketActions} from './marketActions';
import {Period} from './Period';
import {periods} from './periods';

export type Fetched<T> =
  | {readonly type: 'succeeded'; readonly value: T}
  | {readonly type: 'failed'; readonly error: HTTPError};

const succeeded = <T>(value: T): Fetched<T> => ({type: 'succeeded', value});
const failed = (error: HTTPError): Fetched<never> => ({type: 'failed', error});

const bind = async <A, B>(
  fetched: Promise<Fetched<A>>,
  check: (value: A) => Fetched<B> | Promise<Fetched<B>>
): Promise<Fetched<B>> => {
  const result = await fetched;
  return result.type === 'succeeded' ? check(result.value) : result;
};

const requested = (uri: string, signal: AbortSignal): Promise<Fetched<Response>> =>
  fetch(uri, {mode: 'cors', signal}).then(succeeded, () => failed(HTTPError.NETWORK_ERROR));

const answered = (response: Response): Fetched<Response> =>
  response.status === 200 ? succeeded(response) : failed(refusals[response.status] ?? HTTPError.UNKNOWN);

const body = (response: Response): Promise<Fetched<unknown>> =>
  response.json().then(succeeded, () => failed(HTTPError.JSON_BODY_ERROR));

const rows = (json: unknown): Fetched<readonly HistoryRow[]> => {
  const found = coinbaseHistory.rowsDecoder.decode(json);
  return found === null ? failed(HTTPError.CANNOT_DECODE) : succeeded(found);
};

const periodCandles = (
  base: string,
  product: string,
  query: string,
  signal: AbortSignal
): Promise<Fetched<readonly Candle[]>> =>
  bind(bind(bind(bind(
    requested(`${base}/products/${product}/candles?${query}`, signal),
    answered), body), rows),
  found => succeeded(coinbaseHistory.toCandles(found)));

type Dispatch = (action: MarketAction) => void;
type Trouble = (trouble: FeedTrouble) => void;

type History = {base: string; product: string};

const candlesFor = ({base, product}: History, period: Period, dispatch: Dispatch, onTrouble: Trouble): () => void => {
  const stopper = new AbortController();
  void periodCandles(base, product, coinbaseHistory.periodQuery(period, new Date()), stopper.signal).then(fetched => {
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

export const historyWithTypeScriptAlone = {
  succeeded, failed, bind, answered, body, rows, periodCandles, candlesFor, mergeLive
};
