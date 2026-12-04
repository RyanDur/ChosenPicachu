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

const tradesReducer = (trades: TradesState, action: MarketAction): TradesState => {
  switch (action.type) {
    case 'feedOpened': return {...trades, status: 'streaming'};
    case 'feedFailed': return {...trades, status: 'failed'};
    case 'tradesArrived': return settled(
      {
        ...trades,
        trades: [...trades.trades, ...action.trades].slice(-liveTrades.cap),
        lastDelivery: newestOf(action.trades)
          .map(newest => ({tradeCount: action.trades.length, newest}))
          .orElse(trades.lastDelivery)
      },
      trades.history,
      [...trades.streamed, ...action.trades]);
    case 'historyArrived': {
      const hydrated = settled(trades, action.trades, trades.streamed);
      return {
        ...hydrated,
        historyStatus: 'arrived',
        markedRowsLastShown: heldTrades.rows(hydrated),
        historySettledSinceLastDelivery: true
      };
    }
    case 'historyRefused': return {...trades, historyStatus: 'refused', historySettledSinceLastDelivery: true};
    case 'historyUnasked': return {...trades, historyStatus: 'unasked', historySettledSinceLastDelivery: true};
    default: return trades;
  }
};

const unaskedCandles: CandlesState = {
  [Period.hour]: periodHistory.unasked,
  [Period.day]: periodHistory.unasked,
  [Period.week]: periodHistory.unasked
};

const candlesReducer = (candles: CandlesState, action: MarketAction): CandlesState => {
  switch (action.type) {
    case 'candlesAsked': return candles[action.period].state === 'arrived'
      ? candles
      : {...candles, [action.period]: periodHistory.loading};
    case 'candlesArrived': return {...candles, [action.period]: {state: 'arrived', candles: action.candles}};
    case 'candlesRefused': return {...candles, [action.period]: periodHistory.unavailable};
    default: return candles;
  }
};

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
