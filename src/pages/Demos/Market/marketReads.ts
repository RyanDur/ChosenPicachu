import {Maybe, maybe} from '@ryandur/sand';
import {TableColumn} from '@components/DragSortableTable/model';
import {Trade} from './coinbase';
import {LiveTradesState} from './live-trades';
import {Period} from './Period';
import {PeriodHistory} from './period-history';
import {Measure, Measured, Measures, cells} from './cells';
import {arrangedView} from './arrangedView';
import {Delivery, HistoryStatus, MarketState} from './marketSlice';
import {heldTrades} from './held-trades';
import {recentTrades} from './recent-trades';

const numberNames = cells.measures.map(({name}) => name).filter(name => name !== 'lookback');

const changed = (was: Measure, now: Measure): boolean => was.display !== now.display || was.ticked !== now.ticked;

const writtenIn = (was: Measures | undefined, now: Measures): number => maybe(was)
  .map(before => numberNames.filter(name => changed(before[name], now[name])).length)
  .orElse(numberNames.length);

type MarketReads = {
  columns: (state: MarketState) => readonly TableColumn<Measured>[];
  rows: (state: MarketState) => readonly Measures[];
  lookbackRows: (state: MarketState) => readonly Measures[];
  liveTrades: (state: MarketState) => readonly Trade[];
  feedStatus: (state: MarketState) => LiveTradesState['status'];
  historyStatus: (state: MarketState) => HistoryStatus;
  tradesInTheHour: (state: MarketState) => number;
  cellsWritten: (state: MarketState) => number;
  lastDelivery: (state: MarketState) => Maybe<Delivery>;
  periodHistoryOf: (period: Period) => (state: MarketState) => PeriodHistory;
};

export const marketReads: MarketReads = {
  columns: ({arrangement}) => arrangedView.columnsOf(arrangement),
  rows: ({arrangement, trades}) => arrangedView.rowsOf(arrangement, heldTrades.marked(trades)),
  lookbackRows: ({trades}) => heldTrades.marked(trades),
  liveTrades: ({trades}) => trades.trades,
  feedStatus: ({trades}) => trades.status,
  historyStatus: ({trades}) => trades.historyStatus,
  cellsWritten: ({trades}) => trades.historyStatus === 'waiting' ? 0 : heldTrades.marked(trades)
    .reduce((written, now, at) => written + writtenIn(trades.markedRowsLastShown[at], now), 0),
  tradesInTheHour: ({trades: {history, streamed}}) => recentTrades.hydrated(history, streamed).length,
  lastDelivery: ({trades}) => maybe(trades.lastDelivery),
  periodHistoryOf: period => ({candles}) => candles[period]
};
