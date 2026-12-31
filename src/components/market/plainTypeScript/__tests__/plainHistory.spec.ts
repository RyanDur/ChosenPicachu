import {http, HttpResponse} from 'msw';
import {server} from '@__test_support/server';
import {standInAddresses} from '@__test_support/standInAddresses';
import {HTTPError} from '@transport';
import {Candle, Period} from '../../candles';
import {FeedTrouble} from '../../exchange';
import {MarketAction, marketActions} from '../../marketActions';
import {plainHistory} from '../plainHistory';

const candlesAt = `${standInAddresses.history}/products/BTC-USD/candles`;
const historyAnswers = (answer: () => Response): void => {
  server.use(http.get(candlesAt, answer));
};
const fetchedFor = (signal = new AbortController().signal) =>
  plainHistory.periodCandles(standInAddresses.history, 'BTC-USD', 'granularity=60', signal);
const hourRequest = () => {
  const dispatched: MarketAction[] = [];
  const told: FeedTrouble[] = [];
  const stop = plainHistory.candlesFor(
    {base: standInAddresses.history, product: 'BTC-USD', now: () => Date.parse('2026-12-30T12:00:00Z')},
    Period.hour, action => dispatched.push(action), trouble => told.push(trouble));
  return {dispatched, told, stop};
};
const aCandle = (openedAt: number): Candle => ({openedAt, low: 1, high: 3, open: 2, close: 2.5, volume: 1});

describe('the history, with TypeScript alone', () => {
  test('hands back the fetched candles, oldest first, opening in milliseconds', async () => {
    historyAnswers(() => HttpResponse.json([[1700000060, 1, 3, 2, 2.5, 1], [1700000000, 4, 6, 5, 5.5, 2]]));

    expect(await fetchedFor()).toEqual({type: 'succeeded', value: [
      {openedAt: 1700000000000, low: 4, high: 6, open: 5, close: 5.5, volume: 2},
      {openedAt: 1700000060000, low: 1, high: 3, open: 2, close: 2.5, volume: 1}
    ]});
  });

  test('fails with a network error when the request never arrives', async () => {
    historyAnswers(() => HttpResponse.error());

    expect(await fetchedFor()).toEqual({type: 'failed', error: HTTPError.NETWORK_ERROR});
  });

  test('fails with the refusal the exchange answered', async () => {
    historyAnswers(() => HttpResponse.json([], {status: 404}));

    expect(await fetchedFor()).toEqual({type: 'failed', error: HTTPError.NOT_FOUND});
  });

  test('fails as unknown when the exchange answers a status with no refusal named', async () => {
    historyAnswers(() => HttpResponse.json([], {status: 418}));

    expect(await fetchedFor()).toEqual({type: 'failed', error: HTTPError.UNKNOWN});
  });

  test('fails with a body error when the answer is not JSON', async () => {
    historyAnswers(() => HttpResponse.text('<html lang="en">502 Bad Gateway</html>'));

    expect(await fetchedFor()).toEqual({type: 'failed', error: HTTPError.JSON_BODY_ERROR});
  });

  test('fails as undecodable when no row is six numbers', async () => {
    historyAnswers(() => HttpResponse.json([[1700000000, 1, 3]]));

    expect(await fetchedFor()).toEqual({type: 'failed', error: HTTPError.CANNOT_DECODE});
  });

  test('a request stopped before its answer arrives as a failure', async () => {
    historyAnswers(() => HttpResponse.json([[1700000000, 1, 3, 2, 2.5, 1]]));
    const stopper = new AbortController();
    const fetched = fetchedFor(stopper.signal);

    stopper.abort();

    expect(await fetched).toEqual({type: 'failed', error: HTTPError.NETWORK_ERROR});
  });

  test('with no live candles yet, keeps every fetched candle', () => {
    const fetched = [aCandle(0), aCandle(60_000)];

    expect(plainHistory.mergeLive(fetched, [], Period.hour)).toEqual(fetched);
  });

  test('keeps the fetched candles from before the first live one, then the live ones', () => {
    const fetched = [aCandle(0), aCandle(60_000), aCandle(120_000)];
    const live = [aCandle(60_000), aCandle(120_000)];

    expect(plainHistory.mergeLive(fetched, live, Period.hour)).toEqual([fetched[0], ...live]);
  });

  test('asks for the hour that ends at the time it is handed', async () => {
    const asked: string[] = [];
    server.use(http.get(candlesAt, ({request}) => {
      const {searchParams} = new URL(request.url);
      asked.push(`${searchParams.get('start')} to ${searchParams.get('end')}`);
      return HttpResponse.json([]);
    }));

    hourRequest();

    await vi.waitFor(() => expect(asked).toEqual(['2026-12-30T11:00:00.000Z to 2026-12-30T12:00:00.000Z']));
  });

  test('hands the candles that arrive to the store', async () => {
    historyAnswers(() => HttpResponse.json([[1700000000, 1, 3, 2, 2.5, 1]]));
    const {dispatched} = hourRequest();

    await vi.waitFor(() =>
      expect(dispatched)
        .toEqual([marketActions.candlesArrived({period: Period.hour, candles: [aCandle(1700000000000)]})]));
  });

  test('records refused candles in the store, and tells the reason', async () => {
    historyAnswers(() => HttpResponse.json([], {status: 500}));
    const {dispatched, told} = hourRequest();

    await vi.waitFor(() => expect(told).toEqual([{type: 'candlesRefused', cause: HTTPError.SERVER_ERROR}]));
    expect(dispatched).toEqual([marketActions.candlesRefused({period: Period.hour})]);
  });

  test('a request we stop hands nothing to the store and tells no trouble', async () => {
    const asked: string[] = [];
    let answer = (): void => undefined;
    const answerHeld = new Promise<void>(resolve => {
      answer = resolve;
    });
    server.use(http.get(candlesAt, async () => {
      asked.push('asked');
      await answerHeld;
      return HttpResponse.json([[1700000000, 1, 3, 2, 2.5, 1]]);
    }));
    const settled: string[] = [];
    const noteSettled = (): void => {
      settled.push('settled');
    };
    server.events.on('request:match', noteSettled);
    onTestFinished(() => {
      server.events.removeListener('request:match', noteSettled);
    });
    const {dispatched, told, stop} = hourRequest();
    await vi.waitFor(() => expect(asked).toEqual(['asked']));

    stop();
    answer();

    await vi.waitFor(() => expect(settled).toEqual(['settled']));
    expect([...dispatched, ...told]).toEqual([]);
  });
});
