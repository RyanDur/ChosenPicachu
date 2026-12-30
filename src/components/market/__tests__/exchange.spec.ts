import {describe, expect, it, onTestFinished, vi} from 'vitest';
import {http, HttpResponse, ws} from 'msw';
import {WebSocketClientConnectionProtocol as Client} from '@mswjs/interceptors/WebSocket';
import {server} from '@__test_support/server';
import {standInAddresses} from '@__test_support/standInAddresses';
import {instantPaints, feedFrames} from '../__test_support';
import {Period, periodHistory} from '../candles';
import {FeedTrouble} from '../exchange';
import {exchange, marketActions, marketReads, marketStore} from '..';

const candles = `${standInAddresses.history}/products/BTC-USD/candles`;
const aStoreOverAHistoryAnswering = (rows: unknown[]) => {
  server.use(http.get(candles, () => HttpResponse.json(rows)));
  const told: FeedTrouble[] = [];
  const store = marketStore(exchange({tradeFeed: '', tradeHistory: standInAddresses.history, tradeProduct: 'BTC-USD'}, instantPaints, trouble => told.push(trouble)));
  return {store, told};
};
const readableRow = [1700000060, 1, 3, 2, 2.5, 1];
const theReadableRowDrawn = {
  type: 'arrived',
  candles: [{openedAt: 1700000060000, low: 1, high: 3, open: 2, close: 2.5, volume: 1}]
};
const gate = (): {opened: Promise<void>; open: () => void} => {
  let open = (): void => undefined;
  const opened = new Promise<void>(resolve => {
    open = resolve;
  });
  return {opened, open};
};

describe('the exchange as middleware', () => {
  const coinbase = ws.link('ws://exchange.test');

  const coinbaseAnswering = (hungUp: Client[]) =>
    server.use(coinbase.addEventListener('connection', ({client}) => {
      client.addEventListener('message', event => {
        if (typeof event.data === 'string' && event.data.includes('subscribe')) {
          client.send(feedFrames.trade(100));
        }
      });
      client.addEventListener('close', () => hungUp.push(client));
    }));

  const coinbaseOnSubscribe = (answer: (client: Client) => void) =>
    server.use(coinbase.addEventListener('connection', ({client}) => {
      client.addEventListener('message', event => {
        if (typeof event.data === 'string' && event.data.includes('subscribe')) {
          answer(client);
        }
      });
    }));

  it('opens the feed and dispatches what arrives when the feed is requested', async () => {
    coinbaseAnswering([]);
    const store = marketStore(exchange({
      tradeFeed: 'ws://exchange.test',
      tradeHistory: '',
      tradeProduct: 'BTC-USD'
    }, instantPaints, () => undefined));
    expect(marketReads.feedStatus(store.state)).toBe('connecting');

    store.dispatch(marketActions.feedRequested());

    await vi.waitFor(() => expect(marketReads.feedStatus(store.state)).toBe('streaming'));
    await vi.waitFor(() => expect(marketReads.liveTrades(store.state)).toHaveLength(1));
  });

  it('should hold the trades the socket delivers until the next paint, then hand them over together', async () => {
    coinbaseOnSubscribe(client => {
      client.send(feedFrames.trade(100));
      client.send(feedFrames.trade(101));
    });
    const paints: FrameRequestCallback[] = [];
    const store = marketStore(exchange({tradeFeed: 'ws://exchange.test', tradeHistory: '', tradeProduct: 'BTC-USD'}, {
      requestAnimationFrame: paint => paints.push(paint),
      cancelAnimationFrame: () => undefined
    }, () => undefined));
    store.dispatch(marketActions.feedRequested());
    await vi.waitFor(() => expect(paints).toHaveLength(1));
    await vi.waitFor(() => expect(marketReads.feedStatus(store.state)).toBe('streaming'));
    expect(marketReads.liveTrades(store.state)).toHaveLength(0);

    paints.forEach(paint => paint(0));

    expect(marketReads.liveTrades(store.state).map(trade => trade.price)).toEqual([100, 101]);
  });

  it('should hand over every batch when the page paints at once', async () => {
    coinbaseOnSubscribe(client => {
      client.send(feedFrames.trade(100));
      client.send(feedFrames.trade(101));
    });
    const store = marketStore(exchange(
      {tradeFeed: 'ws://exchange.test', tradeHistory: '', tradeProduct: 'BTC-USD'}, instantPaints, () => undefined));

    store.dispatch(marketActions.feedRequested());

    await vi.waitFor(() =>
      expect(marketReads.liveTrades(store.state).map(trade => trade.price)).toEqual([100, 101]));
  });

  it('should hand over a full batch at once while the page paints nothing, as in a hidden tab', async () => {
    const prices = Array.from({length: 1501}, (_, index) => index + 1);
    coinbaseOnSubscribe(client => prices.forEach(price => client.send(feedFrames.trade(price))));
    const store = marketStore(exchange({tradeFeed: 'ws://exchange.test', tradeHistory: '', tradeProduct: 'BTC-USD'}, {
      requestAnimationFrame: () => 1,
      cancelAnimationFrame: () => undefined
    }, () => undefined));

    store.dispatch(marketActions.feedRequested());

    await vi.waitFor(() =>
      expect(marketReads.liveTrades(store.state).map(trade => trade.price)).toEqual(prices.slice(0, 1500)));
  });

  it('should hand over the trades it holds before the feed reads failed when the exchange hangs up', async () => {
    coinbaseOnSubscribe(client => {
      client.send(feedFrames.trade(100));
      // msw drops a message sent in the same turn as close, where a real socket delivers it first
      setTimeout(() => client.close());
    });
    const store = marketStore(exchange({tradeFeed: 'ws://exchange.test', tradeHistory: '', tradeProduct: 'BTC-USD'}, {
      requestAnimationFrame: () => 1,
      cancelAnimationFrame: () => undefined
    }, () => undefined));

    store.dispatch(marketActions.feedRequested());

    await vi.waitFor(() => expect(marketReads.feedStatus(store.state)).toBe('failed'));
    expect(marketReads.liveTrades(store.state).map(trade => trade.price)).toEqual([100]);
  });

  it('hangs up when the feed is released', async () => {
    const hungUp: Client[] = [];
    coinbaseAnswering(hungUp);
    const store = marketStore(exchange({
      tradeFeed: 'ws://exchange.test',
      tradeHistory: '',
      tradeProduct: 'BTC-USD'
    }, instantPaints, () => undefined));
    store.dispatch(marketActions.feedRequested());
    await vi.waitFor(() => expect(marketReads.feedStatus(store.state)).toBe('streaming'));

    store.dispatch(marketActions.feedReleased());

    await vi.waitFor(() => expect(hungUp).toHaveLength(1));
  });

  it('should drop the trades it holds and cancel the paint it asked for when the feed is released', async () => {
    coinbaseOnSubscribe(client => client.send(feedFrames.trade(100)));
    const paints: FrameRequestCallback[] = [];
    const canceled: number[] = [];
    const store = marketStore(exchange({tradeFeed: 'ws://exchange.test', tradeHistory: '', tradeProduct: 'BTC-USD'}, {
      requestAnimationFrame: paint => paints.push(paint),
      cancelAnimationFrame: frame => canceled.push(frame)
    }, () => undefined));
    store.dispatch(marketActions.feedRequested());
    await vi.waitFor(() => expect(paints).toHaveLength(1));

    store.dispatch(marketActions.feedReleased());
    paints.forEach(paint => paint(0));

    expect(canceled).toEqual([1]);
    expect(marketReads.liveTrades(store.state)).toHaveLength(0);
  });

  it('an action that is not a feed request reaches the store untouched', () => {
    const store = marketStore(exchange({
      tradeFeed: 'ws://exchange.test',
      tradeHistory: '',
      tradeProduct: 'BTC-USD'
    }, instantPaints, () => undefined));

    store.dispatch(marketActions.feedOpened());

    expect(marketReads.feedStatus(store.state)).toBe('streaming');
  });

  it('asking for a period fetches its candles into the store', async () => {
    server.use(http.get(`${standInAddresses.history}/products/BTC-USD/candles`, () => HttpResponse.json([[1700000000, 1, 3, 2, 2.5, 1]])));
    const store = marketStore(exchange({tradeFeed: '', tradeHistory: standInAddresses.history, tradeProduct: 'BTC-USD'}, instantPaints, () => undefined));
    expect(marketReads.periodHistoryOf(Period.hour)(store.state)).toEqual({type: 'unasked'});

    store.dispatch(marketActions.candlesAsked({period: Period.hour}));

    await vi.waitFor(() => expect(marketReads.periodHistoryOf(Period.hour)(store.state)).toEqual({
      type: 'arrived',
      candles: [{openedAt: 1700000000000, low: 1, high: 3, open: 2, close: 2.5, volume: 1}]
    }));
  });

  it('asking for a period asks for the span that ends now', async () => {
    vi.setSystemTime(new Date('2026-11-08T12:00:00.000Z'));
    onTestFinished(() => {
      vi.useRealTimers();
    });
    const asked: string[] = [];
    server.use(http.get(candles, ({request}) => {
      asked.push(new URL(request.url).search);
      return HttpResponse.json([]);
    }));
    const store = marketStore(exchange({tradeFeed: '', tradeHistory: standInAddresses.history, tradeProduct: 'BTC-USD'}, instantPaints, () => undefined));

    store.dispatch(marketActions.candlesAsked({period: Period.hour}));

    await vi.waitFor(() => expect(asked).toEqual([
      '?granularity=60&start=2026-11-08T11%3A00%3A00.000Z&end=2026-11-08T12%3A00%3A00.000Z'
    ]));
  });

  it('a refused history of trades is refused in the store, and the trouble is told', async () => {
    server.use(http.get(`${standInAddresses.history}/products/BTC-USD/trades`, () => HttpResponse.json([], {status: 500})));
    const told: FeedTrouble[] = [];
    const store = marketStore(exchange({tradeFeed: '', tradeHistory: standInAddresses.history, tradeProduct: 'BTC-USD'}, instantPaints, trouble => told.push(trouble)));

    store.dispatch(marketActions.feedRequested());

    await vi.waitFor(() => expect(marketReads.historyStatus(store.state)).toBe('refused'));
    expect(told.map(({type}) => type)).toEqual(['historyRefused']);
  });

  it('a market with no history of trades to ask leaves it unasked, and no trouble is told', () => {
    const told: FeedTrouble[] = [];
    const store = marketStore(exchange({tradeFeed: '', tradeHistory: '', tradeProduct: 'BTC-USD'}, instantPaints, trouble => told.push(trouble)));

    store.dispatch(marketActions.feedRequested());

    expect(marketReads.historyStatus(store.state)).toBe('unasked');
    expect(told).toEqual([]);
  });

  it('a period whose history is refused is unavailable, and the trouble is told', async () => {
    server.use(http.get(`${standInAddresses.history}/products/BTC-USD/candles`, () => HttpResponse.json([], {status: 500})));
    const told: FeedTrouble[] = [];
    const store = marketStore(exchange({tradeFeed: '', tradeHistory: standInAddresses.history, tradeProduct: 'BTC-USD'}, instantPaints, trouble => told.push(trouble)));

    store.dispatch(marketActions.candlesAsked({period: Period.day}));

    await vi.waitFor(() => expect(marketReads.periodHistoryOf(Period.day)(store.state)).toEqual({type: 'unavailable'}));
    expect(told.map(({type}) => type)).toEqual(['candlesRefused']);
  });

  it('a row short of six numbers is left out and the rest draw', async () => {
    const {store, told} = aStoreOverAHistoryAnswering([readableRow, [1700000000, 1, 3, 2, 2.5]]);

    store.dispatch(marketActions.candlesAsked({period: Period.hour}));

    await vi.waitFor(() => expect(marketReads.periodHistoryOf(Period.hour)(store.state)).toEqual(theReadableRowDrawn));
    expect(told).toEqual([]);
  });

  it('a row of more than six numbers is left out and the rest draw', async () => {
    const {store, told} = aStoreOverAHistoryAnswering([readableRow, [1700000000, 1, 3, 2, 2.5, 1, 7]]);

    store.dispatch(marketActions.candlesAsked({period: Period.hour}));

    await vi.waitFor(() => expect(marketReads.periodHistoryOf(Period.hour)(store.state)).toEqual(theReadableRowDrawn));
    expect(told).toEqual([]);
  });

  it('a row whose fields are not all numbers is left out and the rest draw', async () => {
    const {store, told} = aStoreOverAHistoryAnswering([readableRow, [1700000000, 1, null, 2, 2.5, 1]]);

    store.dispatch(marketActions.candlesAsked({period: Period.hour}));

    await vi.waitFor(() => expect(marketReads.periodHistoryOf(Period.hour)(store.state)).toEqual(theReadableRowDrawn));
    expect(told).toEqual([]);
  });

  it('a history whose every row is unreadable is unavailable, and the trouble is told', async () => {
    const {store, told} = aStoreOverAHistoryAnswering([['1700000000', '1', '3', '2', '2.5', '1'], [1700000000, 1, 3]]);

    store.dispatch(marketActions.candlesAsked({period: Period.hour}));

    await vi.waitFor(() => expect(marketReads.periodHistoryOf(Period.hour)(store.state)).toEqual({type: 'unavailable'}));
    expect(told.map(({type}) => type)).toEqual(['candlesRefused']);
  });

  it('a period whose history is empty has arrived with no candles, and no trouble is told', async () => {
    const {store, told} = aStoreOverAHistoryAnswering([]);

    store.dispatch(marketActions.candlesAsked({period: Period.hour}));

    await vi.waitFor(() => expect(marketReads.periodHistoryOf(Period.hour)(store.state)).toEqual({type: 'arrived', candles: []}));
    expect(told).toEqual([]);
  });

  it('a period with no history to ask is unavailable, and no trouble is told', () => {
    const told: FeedTrouble[] = [];
    const store = marketStore(exchange({tradeFeed: '', tradeHistory: '', tradeProduct: 'BTC-USD'}, instantPaints, trouble => told.push(trouble)));

    store.dispatch(marketActions.candlesAsked({period: Period.hour}));

    expect(marketReads.periodHistoryOf(Period.hour)(store.state)).toEqual({type: 'unavailable'});
    expect(told).toEqual([]);
  });

  it('a candle ask in flight is dropped when the feed is released, and no trouble is told', async () => {
    const answer = gate();
    const aborted = gate();
    let answered = false;
    server.use(http.get(candles, async ({request}) => {
      if (request.signal.aborted) {
        aborted.open();
      } else {
        request.signal.addEventListener('abort', aborted.open);
      }
      await answer.opened;
      answered = true;
      return HttpResponse.json([], {status: 500});
    }));
    const told: FeedTrouble[] = [];
    const store = marketStore(exchange({tradeFeed: '', tradeHistory: standInAddresses.history, tradeProduct: 'BTC-USD'}, instantPaints, trouble => told.push(trouble)));
    store.dispatch(marketActions.candlesAsked({period: Period.hour}));

    store.dispatch(marketActions.feedReleased());
    await aborted.opened;
    answer.open();
    await vi.waitFor(() => expect(answered).toBe(true));

    expect(marketReads.periodHistoryOf(Period.hour)(store.state)).toEqual({type: 'loading'});
    expect(told).toEqual([]);
  });

  it('asking the same period twice keeps only the later answer', async () => {
    const answers = [gate(), gate()];
    const answered: number[] = [];
    let asks = 0;
    server.use(http.get(candles, async () => {
      asks += 1;
      const ask = asks;
      await answers[ask - 1].opened;
      answered.push(ask);
      return HttpResponse.json([[1700000000 + ask, 1, 3, 2, 2.5, 1]]);
    }));
    const store = marketStore(exchange({tradeFeed: '', tradeHistory: standInAddresses.history, tradeProduct: 'BTC-USD'}, instantPaints, () => undefined));

    store.dispatch(marketActions.candlesAsked({period: Period.hour}));
    store.dispatch(marketActions.candlesAsked({period: Period.hour}));
    answers[1].open();
    await vi.waitFor(() => expect(answered).toEqual([2]));
    answers[0].open();
    await vi.waitFor(() => expect(answered).toEqual([2, 1]));

    const shown = periodHistory.candlesOf(marketReads.periodHistoryOf(Period.hour)(store.state));
    expect(shown.map(({openedAt}) => openedAt)).toEqual([1700000002000]);
  });
});
