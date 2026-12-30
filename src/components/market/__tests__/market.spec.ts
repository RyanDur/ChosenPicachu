import {Trade} from '../coinbase';
import {Period} from '../candles';
import {marketActions, marketReads, marketStore} from '..';

const trade = (id: number, price: number): Trade =>
  ({id, price, tradedAt: 1700000000000 + id, size: 1, takerSide: 'sell'});

const tradeAfter = (minutes: number, id: number, price = 100): Trade =>
  ({...trade(id, price), tradedAt: 1700000000000 + minutes * 60000});

const rowNamed = (store: ReturnType<typeof marketStore>, name: string) =>
  marketReads.rows(store.state).find(row => row.lookback.display === name);

describe('the market store', () => {
  it('a trade arriving keeps it in the trades and folds it into the measures', () => {
    const store = marketStore();
    const before = marketReads.rows(store.state).map(row => row.trades?.display);

    store.dispatch(marketActions.tradesArrived({trades: [trade(1, 100)]}));

    expect(marketReads.liveTrades(store.state)).toHaveLength(1);
    expect(marketReads.rows(store.state).map(row => row.trades?.display)).not.toEqual(before);
    expect(marketReads.rows(store.state)[0]?.trades?.display).toBe('1');
  });

  it('keeps the last delivery of trades: how many came, and the newest', () => {
    const store = marketStore();
    store.dispatch(marketActions.tradesArrived({trades: [trade(1, 100)]}));

    store.dispatch(marketActions.tradesArrived({trades: [trade(2, 100), trade(3, 101), trade(4, 102)]}));

    expect(marketReads.lastDelivery(store.state).orNull()).toEqual({tradeCount: 3, newest: trade(4, 102)});
  });

  it('an empty delivery keeps the last one that brought trades', () => {
    const store = marketStore();
    store.dispatch(marketActions.tradesArrived({trades: [trade(1, 100), trade(2, 101)]}));

    store.dispatch(marketActions.tradesArrived({trades: []}));

    expect(marketReads.lastDelivery(store.state).orNull()).toEqual({tradeCount: 2, newest: trade(2, 101)});
  });

  it('holds no delivery before the first trade arrives', () => {
    expect(marketReads.lastDelivery(marketStore().state).orNull()).toBeNull();
  });

  it('counts the trades of the last hour once each, from the recent past and the feed', () => {
    const store = marketStore();
    store.dispatch(marketActions.historyArrived({trades: [tradeAfter(0, 1), tradeAfter(20, 2)]}));

    store.dispatch(marketActions.tradesArrived({trades: [tradeAfter(20, 2), tradeAfter(65, 3)]}));

    expect(marketReads.tradesInTheHour(store.state)).toBe(2);
  });

  it('counts no trades in the hour before any arrive', () => {
    expect(marketReads.tradesInTheHour(marketStore().state)).toBe(0);
  });

  it('writes no cells while the recent past is waited for', () => {
    const store = marketStore();

    store.dispatch(marketActions.tradesArrived({trades: [trade(1, 100)]}));

    expect(marketReads.cellsWritten(store.state)).toBe(0);
  });

  it('writes every cell when the recent past arrives, over the dashes', () => {
    const store = marketStore();

    store.dispatch(marketActions.historyArrived({trades: [trade(1, 100)]}));

    expect(marketReads.cellsWritten(store.state)).toBe(30);
  });

  it('writes the cells whose number a delivery changed', () => {
    const store = marketStore();
    store.dispatch(marketActions.historyArrived({trades: [trade(1, 100)]}));

    store.dispatch(marketActions.tradesArrived({trades: [trade(2, 100)]}));

    expect(marketReads.cellsWritten(store.state)).toBe(15);
  });

  it('writes the cells whose mark comes off, though their number stayed', () => {
    const store = marketStore();
    store.dispatch(marketActions.historyArrived({trades: [trade(1, 100)]}));
    store.dispatch(marketActions.tradesArrived({trades: [trade(2, 100)]}));

    store.dispatch(marketActions.tradesArrived({trades: []}));

    expect(marketReads.cellsWritten(store.state)).toBe(15);
  });

  it('the trades of the recent past are waited for until they arrive', () => {
    const store = marketStore();
    expect(marketReads.historyStatus(store.state)).toBe('waiting');

    store.dispatch(marketActions.historyArrived({trades: [trade(1, 100)]}));

    expect(marketReads.historyStatus(store.state)).toBe('arrived');
  });

  it('the trades of the recent past can be refused', () => {
    const store = marketStore();

    store.dispatch(marketActions.historyRefused());

    expect(marketReads.historyStatus(store.state)).toBe('refused');
  });

  it('the trades of the recent past can go unasked', () => {
    const store = marketStore();

    store.dispatch(marketActions.historyUnasked());

    expect(marketReads.historyStatus(store.state)).toBe('unasked');
  });

  it('history arriving folds into the measures too', () => {
    const store = marketStore();

    store.dispatch(marketActions.historyArrived({trades: [trade(1, 100)]}));

    expect(marketReads.rows(store.state)[0]?.trades?.display).toBe('1');
  });

  it('history arriving after trades have streamed clears the marks the newest trade left', () => {
    const store = marketStore();
    store.dispatch(marketActions.tradesArrived({trades: [trade(2, 100)]}));
    store.dispatch(marketActions.tradesArrived({trades: [trade(3, 101)]}));

    store.dispatch(marketActions.historyArrived({trades: [trade(1, 90)]}));

    expect(marketReads.rows(store.state)[0]?.trades?.ticked).toBeUndefined();
  });

  it('an empty recent past writes only the cells that leave their dash', () => {
    const store = marketStore();

    store.dispatch(marketActions.historyArrived({trades: []}));

    expect(marketReads.cellsWritten(store.state)).toBe(20);
  });

  it('a refusal after trades have streamed writes every cell over the dashes', () => {
    const store = marketStore();
    store.dispatch(marketActions.tradesArrived({trades: [trade(1, 100)]}));
    store.dispatch(marketActions.tradesArrived({trades: [trade(2, 101)]}));

    store.dispatch(marketActions.historyRefused());

    expect(marketReads.cellsWritten(store.state)).toBe(30);
  });

  it('a refusal after trades have streamed marks no number in the live table, since it showed only dashes', () => {
    const store = marketStore();
    store.dispatch(marketActions.tradesArrived({trades: [trade(1, 100)]}));
    store.dispatch(marketActions.tradesArrived({trades: [trade(2, 101)]}));

    store.dispatch(marketActions.historyRefused());

    expect(marketReads.lookbackRows(store.state).flatMap(row => [row.trades, row.vwap].map(measure => measure?.ticked)))
      .toEqual(Array(10).fill(undefined));
  });

  it('after a refusal, the next delivery writes only what changed from the unmarked numbers the table showed', () => {
    const store = marketStore();
    store.dispatch(marketActions.tradesArrived({trades: [trade(1, 100)]}));
    store.dispatch(marketActions.tradesArrived({trades: [trade(2, 101)]}));
    store.dispatch(marketActions.historyRefused());

    store.dispatch(marketActions.tradesArrived({trades: []}));

    expect(marketReads.cellsWritten(store.state)).toBe(0);
  });

  it('a refusal after trades have streamed keeps the marks the newest trade left in the rows', () => {
    const store = marketStore();
    store.dispatch(marketActions.tradesArrived({trades: [trade(1, 100)]}));
    store.dispatch(marketActions.tradesArrived({trades: [trade(2, 101)]}));

    store.dispatch(marketActions.historyRefused());

    expect(marketReads.rows(store.state)[0]?.trades?.ticked).toBe('up');
  });

  it('a recent past never asked for, after trades have streamed, keeps the marks the newest trade left in the rows', () => {
    const store = marketStore();
    store.dispatch(marketActions.tradesArrived({trades: [trade(1, 100)]}));
    store.dispatch(marketActions.tradesArrived({trades: [trade(2, 101)]}));

    store.dispatch(marketActions.historyUnasked());

    expect(marketReads.rows(store.state)[0]?.trades?.ticked).toBe('up');
  });

  it('a recent past never asked for, after trades have streamed, writes every cell over the dashes', () => {
    const store = marketStore();
    store.dispatch(marketActions.tradesArrived({trades: [trade(1, 100)]}));
    store.dispatch(marketActions.tradesArrived({trades: [trade(2, 101)]}));

    store.dispatch(marketActions.historyUnasked());

    expect(marketReads.cellsWritten(store.state)).toBe(30);
  });

  it('past the newest 1500 trades the oldest fall off the front', () => {
    const store = marketStore();

    Array.from({length: 1501}, (_, at) => trade(at + 1, 100))
      .forEach(arrived => store.dispatch(marketActions.tradesArrived({trades: [arrived]})));

    expect(marketReads.liveTrades(store.state)).toHaveLength(1500);
    expect(marketReads.liveTrades(store.state)[0].id).toBe(2);
  });

  it('a trade arriving past the newest 1500 counts and marks the 1501st', () => {
    const store = marketStore();
    store.dispatch(marketActions.tradesArrived({trades: Array.from({length: 1500}, (_, at) => trade(at + 1, 100))}));

    store.dispatch(marketActions.tradesArrived({trades: [trade(1501, 100)]}));

    expect(rowNamed(store, 'this minute')?.trades?.display).toBe('1,501');
    expect(rowNamed(store, 'this minute')?.trades?.ticked).toBe('up');
  });

  it('a session keeps counting the trades that aged out of the hour', () => {
    const store = marketStore();
    store.dispatch(marketActions.tradesArrived({trades: [tradeAfter(0, 1), tradeAfter(30, 2)]}));

    store.dispatch(marketActions.tradesArrived({trades: [tradeAfter(61, 3)]}));

    expect(rowNamed(store, 'this hour')?.trades?.display).toBe('2');
    expect(rowNamed(store, 'session')?.trades?.display).toBe('3');
  });

  it('a session\'s change runs from its first trade after that trade aged out', () => {
    const store = marketStore();
    store.dispatch(marketActions.tradesArrived({trades: [tradeAfter(0, 1, 100)]}));

    store.dispatch(marketActions.tradesArrived({trades: [tradeAfter(61, 2, 110)]}));

    expect(rowNamed(store, 'session')?.change?.display).toBe('+$10.00');
  });

  it('a session\'s vwap weighs the trades that aged out', () => {
    const store = marketStore();
    store.dispatch(marketActions.tradesArrived({trades: [tradeAfter(0, 1, 100)]}));

    store.dispatch(marketActions.tradesArrived({trades: [tradeAfter(61, 2, 110)]}));

    expect(rowNamed(store, 'session')?.vwap?.display).toBe('$105.00');
  });

  it('history older than the hour still counts in the session', () => {
    const store = marketStore();
    store.dispatch(marketActions.tradesArrived({trades: [tradeAfter(61, 2)]}));

    store.dispatch(marketActions.historyArrived({trades: [tradeAfter(0, 1)]}));

    expect(rowNamed(store, 'this hour')?.trades?.display).toBe('1');
    expect(rowNamed(store, 'session')?.trades?.display).toBe('2');
  });

  it('an hour nothing has asked for is unasked', () => {
    const store = marketStore();

    expect(marketReads.periodHistoryOf(Period.hour)(store.state)).toEqual({type: 'unasked'});
  });

  it('asking for a period loads it until its candles come', () => {
    const store = marketStore();

    store.dispatch(marketActions.candlesAsked({period: Period.day}));

    expect(marketReads.periodHistoryOf(Period.day)(store.state)).toEqual({type: 'loading'});
  });

  it('asking again for a period that has arrived keeps its candles while the new ones are on their way', () => {
    const store = marketStore();
    const candle = {openedAt: 1700000000000, low: 1, high: 3, open: 2, close: 2.5, volume: 1};
    store.dispatch(marketActions.candlesArrived({period: Period.hour, candles: [candle]}));

    store.dispatch(marketActions.candlesAsked({period: Period.hour}));

    expect(marketReads.periodHistoryOf(Period.hour)(store.state)).toEqual({type: 'arrived', candles: [candle]});
  });
});
