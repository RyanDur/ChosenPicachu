import {Maybe, maybe, not} from '@ryandur/sand';
import type {Slice} from '@components/store';
import {Arrangement, arrangements} from '@components/DragSortableTable/model';
import {Trade} from './coinbase';
import {LiveTradesState, liveTrades} from './live-trades';
import {Period} from './Period';
import {PeriodHistory, periodHistory} from './period-history';
import {Measures, cells} from './cells';
import {Tally, tradeTotals} from './trade-totals';
import {recentTrades} from './recent-trades';
import {MarketAction} from './marketActions';
import {heldTrades} from './held-trades';
import {reducers} from '@components/store';

export type HistoryStatus = 'waiting' | 'arrived' | 'refused' | 'unasked';

export type Delivery = {
  readonly tradeCount: number;
  readonly newest: Trade;
};

export type TradesState = LiveTradesState & {
  readonly historyStatus: HistoryStatus;
  readonly history: readonly Trade[];
  readonly streamed: readonly Trade[];
  readonly agedOut: Tally;
  readonly markedRowsLastShown: readonly Measures[];
  readonly historySettledSinceLastDelivery: boolean;
  readonly lastDelivery?: Delivery;
};

export type CandlesState = Readonly<Record<Period, PeriodHistory>>;

export type MarketState = {
  readonly trades: TradesState;
  readonly candles: CandlesState;
  readonly arrangement: Arrangement;
};

const noTrades: TradesState = {
  ...liveTrades.opening,
  historyStatus: 'waiting',
  ...heldTrades.none,
  markedRowsLastShown: cells.waiting,
  historySettledSinceLastDelivery: false
};

const settled = (trades: TradesState, history: readonly Trade[], streamed: readonly Trade[]): TradesState => {
  const held = recentTrades.hydrated(history, streamed);
  const newest = maybe(held[held.length - 1]).map(({tradedAt}) => tradedAt).orElse(0);
  const fresh = (trade: Trade): boolean => newest - trade.tradedAt < tradeTotals.heldFor;
  const agedOut = tradeTotals.joined(trades.agedOut, tradeTotals.tallied(held.filter(trade => not(fresh(trade)))));
  return {
    ...trades,
    history: history.filter(fresh),
    streamed: streamed.filter(fresh),
    agedOut,
    markedRowsLastShown: heldTrades.markedAgainstWhatTheLiveTableShowed(trades),
    historySettledSinceLastDelivery: false
  };
};

const newestOf = (batch: readonly Trade[]): Maybe<Trade> => maybe(batch[0])
  .map(first => batch.reduce((newest, trade) => trade.tradedAt >= newest.tradedAt ? trade : newest, first));

const withHistory = (trades: TradesState, history: readonly Trade[]): TradesState => {
  const hydrated = settled(trades, history, trades.streamed);
  return {
    ...hydrated,
    historyStatus: 'arrived',
    markedRowsLastShown: heldTrades.rows(hydrated),
    historySettledSinceLastDelivery: true
  };
};

const tradesReducer = reducers.fromSome<TradesState, MarketAction>({
  feedOpened: (trades): TradesState => ({...trades, status: 'streaming'}),
  feedFailed: (trades): TradesState => ({...trades, status: 'failed'}),
  tradesArrived: (trades, {trades: arrived}): TradesState => settled(
    {
      ...trades,
      trades: [...trades.trades, ...arrived].slice(-liveTrades.cap),
      lastDelivery: newestOf(arrived)
        .map(newest => ({tradeCount: arrived.length, newest}))
        .orElse(trades.lastDelivery)
    },
    trades.history,
    [...trades.streamed, ...arrived]),
  historyArrived: (trades, {trades: history}): TradesState => withHistory(trades, history),
  historyRefused: (trades): TradesState =>
    ({...trades, historyStatus: 'refused', historySettledSinceLastDelivery: true}),
  historyUnasked: (trades): TradesState =>
    ({...trades, historyStatus: 'unasked', historySettledSinceLastDelivery: true})
});

const unaskedCandles: CandlesState = {
  [Period.hour]: periodHistory.unasked,
  [Period.day]: periodHistory.unasked,
  [Period.week]: periodHistory.unasked
};

const candlesReducer = reducers.fromSome<CandlesState, MarketAction>({
  candlesAsked: (candles, {period}): CandlesState => candles[period].state === 'arrived'
    ? candles
    : {...candles, [period]: periodHistory.loading},
  candlesArrived: (candles, {period, candles: arrived}): CandlesState =>
    ({...candles, [period]: {state: 'arrived', candles: arrived}}),
  candlesRefused: (candles, {period}): CandlesState => ({...candles, [period]: periodHistory.unavailable})
});

const arranged = arrangements.of(
  cells.measures.map(({name}) => name),
  tradeTotals.lookbacks.map(({lookback}) => lookback)
);

export const marketSlice: Slice<MarketState, MarketAction> = {
  initial: {trades: noTrades, candles: unaskedCandles, arrangement: arranged},
  reduce: (state, action) => ({
    trades: tradesReducer(state.trades, action),
    candles: candlesReducer(state.candles, action),
    arrangement: arrangements.reducer(state.arrangement, action)
  })
};
