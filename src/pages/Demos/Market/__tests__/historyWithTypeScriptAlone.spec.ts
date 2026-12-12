import {http, HttpResponse} from 'msw';
import {HISTORY, server} from '@__test_support/server';
import {HTTPError} from '@transport';
import {Candle} from '../candles';
import {historyWithTypeScriptAlone} from '../historyWithTypeScriptAlone';
import {Period} from '../Period';

const candlesAt = `${HISTORY}/products/BTC-USD/candles`;
const historyAnswers = (answer: () => Response): void => {
  server.use(http.get(candlesAt, answer));
};
const fetchedFor = (signal = new AbortController().signal) =>
  historyWithTypeScriptAlone.periodCandles(HISTORY, 'BTC-USD', 'granularity=60', signal);
const aCandle = (openedAt: number): Candle => ({openedAt, low: 1, high: 3, open: 2, close: 2.5, volume: 1});

describe('the history, with TypeScript alone', () => {
  test('hands back the fetched candles, oldest first, opening in milliseconds', async () => {
    historyAnswers(() => HttpResponse.json([[1700000060, 1, 3, 2, 2.5, 1], [1700000000, 4, 6, 5, 5.5, 2]]));

    expect(await fetchedFor()).toEqual({kind: 'succeeded', value: [
      {openedAt: 1700000000000, low: 4, high: 6, open: 5, close: 5.5, volume: 2},
      {openedAt: 1700000060000, low: 1, high: 3, open: 2, close: 2.5, volume: 1}
    ]});
  });

  test('fails with a network error when the request never arrives', async () => {
    historyAnswers(() => HttpResponse.error());

    expect(await fetchedFor()).toEqual({kind: 'failed', error: HTTPError.NETWORK_ERROR});
  });

  test('fails with the refusal the exchange answered', async () => {
    historyAnswers(() => HttpResponse.json([], {status: 404}));

    expect(await fetchedFor()).toEqual({kind: 'failed', error: HTTPError.NOT_FOUND});
  });

  test('fails as unknown when the exchange answers a status with no refusal named', async () => {
    historyAnswers(() => HttpResponse.json([], {status: 418}));

    expect(await fetchedFor()).toEqual({kind: 'failed', error: HTTPError.UNKNOWN});
  });

  test('fails with a body error when the answer is not JSON', async () => {
    historyAnswers(() => HttpResponse.text('<html lang="en">502 Bad Gateway</html>'));

    expect(await fetchedFor()).toEqual({kind: 'failed', error: HTTPError.JSON_BODY_ERROR});
  });

  test('fails as undecodable when no row is six numbers', async () => {
    historyAnswers(() => HttpResponse.json([[1700000000, 1, 3]]));

    expect(await fetchedFor()).toEqual({kind: 'failed', error: HTTPError.CANNOT_DECODE});
  });

  test('a request stopped before its answer arrives as a failure', async () => {
    historyAnswers(() => HttpResponse.json([[1700000000, 1, 3, 2, 2.5, 1]]));
    const stopper = new AbortController();
    const fetched = fetchedFor(stopper.signal);

    stopper.abort();

    expect(await fetched).toEqual({kind: 'failed', error: HTTPError.NETWORK_ERROR});
  });

  test('with no live candles yet, keeps every fetched candle', () => {
    const fetched = [aCandle(0), aCandle(60_000)];

    expect(historyWithTypeScriptAlone.mergeLive(fetched, [], Period.hour)).toEqual(fetched);
  });

  test('keeps the fetched candles from before the first live one, then the live ones', () => {
    const fetched = [aCandle(0), aCandle(60_000), aCandle(120_000)];
    const live = [aCandle(60_000), aCandle(120_000)];

    expect(historyWithTypeScriptAlone.mergeLive(fetched, live, Period.hour)).toEqual([fetched[0], ...live]);
  });
});
