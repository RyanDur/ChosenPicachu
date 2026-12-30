import {has, Maybe, maybe, nothing, some} from '@ryandur/sand';
import {ColumnLabel, TableRow} from '@components/DragSortableTable/model';
import {counts} from '../counts';
import {money} from '../money';
import {Lookback, LookbackTotals, PriceSummary, tradeTotals} from './tradeTotals';

export type Measure = {
  display: string;
  value?: number;
  ticked?: Tick;
};

export type Tick = 'up' | 'down';

const numberNames = ['trades', 'buys', 'sells', 'volume', 'vwap', 'change'] as const;

const measureNames = ['lookback', ...numberNames] as const;

export type MeasureName = typeof measureNames[number];

export type NumberName = typeof numberNames[number];

const dash: Measure = {display: '—'};

const hasArrived = ({display}: Measure): boolean => display !== dash.display;

const priceChange = (prices?: PriceSummary): Measure =>
  has(prices) ? {display: money.deltaLabel(prices.opened, prices.closed), value: prices.closed - prices.opened} : dash;

const averaged = (prices?: PriceSummary): Measure =>
  has(prices) ? {display: money.dollarsAndCents(prices.vwap), value: prices.vwap} : dash;

export type LookbackMeasure = Measure & {key: Lookback};

export type Measures = Readonly<{lookback: LookbackMeasure} & Record<NumberName, Measure>>;

export type MeasureLabel = ColumnLabel;

const measures: readonly {name: MeasureName; data: MeasureLabel}[] =
  measureNames.map(name => ({name, data: {label: name}}));

const seated = (rows: readonly Measures[]): readonly TableRow[] =>
  rows.map(row => ({
    key: row.lookback.key,
    values: Object.fromEntries(measureNames.map(name => [name, row[name].value]))
  }));

const from = (aggregate: LookbackTotals): Measures => ({
  lookback: {display: aggregate.name, key: aggregate.lookback},
  trades: {display: counts.grouped(aggregate.trades), value: aggregate.trades},
  buys: {display: counts.grouped(aggregate.buys), value: aggregate.buys},
  sells: {display: counts.grouped(aggregate.sells), value: aggregate.sells},
  volume: {display: aggregate.volume.toFixed(2), value: aggregate.volume},
  vwap: averaged(aggregate.prices),
  change: priceChange(aggregate.prices)
});

const directionOf = (was: Measure, now: Measure): Maybe<Tick> =>
  was.display === now.display
    ? nothing()
    : maybe(was.value).mBind(numberBefore => maybe(now.value).mBind(numberNow =>
      numberNow === numberBefore ? nothing() : some<Tick>(numberNow > numberBefore ? 'up' : 'down')));

const marked = (was: Measure, now: Measure): Measure =>
  directionOf(was, now).map(direction => ({...now, ticked: direction})).orElse(now);

const markedAgainst = (was: Measures, now: Measures): Measures => ({
  lookback: now.lookback,
  trades: marked(was.trades, now.trades),
  buys: marked(was.buys, now.buys),
  sells: marked(was.sells, now.sells),
  volume: marked(was.volume, now.volume),
  vwap: marked(was.vwap, now.vwap),
  change: marked(was.change, now.change)
});

const waiting: readonly Measures[] = tradeTotals.lookbacks.map(({lookback, name}) => ({
  lookback: {display: name, key: lookback},
  trades: dash,
  buys: dash,
  sells: dash,
  volume: dash,
  vwap: dash,
  change: dash
}));

type Cells = {
  measures: readonly {name: MeasureName; data: MeasureLabel}[];
  numberNames: readonly NumberName[];
  inTheTable: number;
  hasArrived: (measure: Measure) => boolean;
  seated: (rows: readonly Measures[]) => readonly TableRow[];
  from: (aggregate: LookbackTotals) => Measures;
  markedAgainst: (was: Measures, now: Measures) => Measures;
  waiting: readonly Measures[];
};

const inTheTable = tradeTotals.lookbacks.length * numberNames.length;

export const cells: Cells = {measures, numberNames, inTheTable, hasArrived, seated, from, markedAgainst, waiting};
