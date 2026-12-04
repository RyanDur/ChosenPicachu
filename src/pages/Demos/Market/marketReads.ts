import {Maybe, maybe} from '@ryandur/sand';
import {TableColumn} from '@components/DragSortableTable/model';
import {Trade} from './coinbase';
import {LiveTradesState} from './live-trades';
import {Period} from './Period';
import {PeriodHistory} from './period-history';
import {Measured, Measures, cells} from './cells';
import {arrangedView} from './arrangedView';
import {Delivery, HistoryStatus, MarketState, TradesState} from './marketSlice';
import {heldTrades} from './held-trades';
import {recentTrades} from './recent-trades';

const markedRows = (trades: TradesState): Measures[] =>
  heldTrades.rows(trades).map((now, at) => cells.markedAgainst(trades.rowsLastShown[at], now));

type MarketReads = {
  columns: (state: MarketState) => readonly TableColumn<Measured>[];
  rows: (state: MarketState) => readonly Measures[];
  lookbackRows: (state: MarketState) => readonly Measures[];
  liveTrades: (state: MarketState) => readonly Trade[];
  feedStatus: (state: MarketState) => LiveTradesState['status'];
  historyStatus: (state: MarketState) => HistoryStatus;
  tradesInTheHour: (state: MarketState) => number;
  lastDelivery: (state: MarketState) => Maybe<Delivery>;
  periodHistoryOf: (period: Period) => (state: MarketState) => PeriodHistory;
};

export const marketReads: MarketReads = {
  columns: ({arrangement}) => arrangedView.columnsOf(arrangement),
  rows: ({arrangement, trades}) => arrangedView.rowsOf(arrangement, markedRows(trades)),
  lookbackRows: ({trades}) => markedRows(trades),
  liveTrades: ({trades}) => trades.trades,
  feedStatus: ({trades}) => trades.status,
  historyStatus: ({trades}) => trades.historyStatus,
  tradesInTheHour: ({trades: {history, streamed}}) => recentTrades.hydrated(history, streamed).length,
  lastDelivery: ({trades}) => maybe(trades.lastDelivery),
  periodHistoryOf: period => ({candles}) => candles[period]
};
